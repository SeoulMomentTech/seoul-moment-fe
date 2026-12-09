const fs = require("node:fs");
const path = require("node:path");

const MARKER_FULL = "<!-- ai-code-review:full -->";
const MARKER_SUMMARY = "<!-- ai-code-review:summary -->";
const MARKER_REPLY = "<!-- ai-code-review:reply -->";
const ALL_MARKERS = [MARKER_FULL, MARKER_SUMMARY];
const REPLY_COMMAND = "/ask";
const MAX_DIFF_LENGTH = 100000;
const MODEL = "gpt-4.1";
const SUMMARY_MODEL = "gpt-4.1-mini";
const TEMPERATURE = 0.2;

const SKIP_PATTERNS = [
  /(^|\/)pnpm-lock\.yaml$/,
  /(^|\/)package-lock\.json$/,
  /(^|\/)yarn\.lock$/,
  /\.lock$/,
  /\.generated\.(ts|js|tsx|jsx)$/,
  /\.snap$/,
  /^public\//,
  /\.md$/,
  /\.svg$/,
  /\.(png|jpg|jpeg|gif|webp|ico)$/,
];

const FENCE_LANG_BY_EXT = {
  ts: "typescript",
  tsx: "tsx",
  js: "javascript",
  jsx: "jsx",
  json: "json",
  css: "css",
  scss: "scss",
  yml: "yaml",
  yaml: "yaml",
  html: "html",
  md: "markdown",
};

function fenceLang(filePath) {
  const ext = filePath.split(".").pop()?.toLowerCase() ?? "";
  return FENCE_LANG_BY_EXT[ext] ?? "";
}

function shouldSkip(filePath) {
  return SKIP_PATTERNS.some((re) => re.test(filePath));
}

function filePriority(filePath) {
  if (/\.(test|spec)\.(ts|tsx|js|jsx)$/.test(filePath)) return 2;
  if (/^apps\/[^/]+\/src\//.test(filePath)) return 0;
  if (/^packages\/[^/]+\/src\//.test(filePath)) return 0;
  return 1;
}

const CHANGED_FILES_TABLE_LIMIT = 30;
const DROPPED_DESCRIPTION_LIMIT = 200;

function truncate(text, limit) {
  if (!text) return "";
  return text.length > limit ? `${text.slice(0, limit - 1)}…` : text;
}

function buildChangedFilesTable(files) {
  const reviewable = files.filter((f) => !shouldSkip(f.filename));
  if (reviewable.length === 0) return "";

  const sorted = [...reviewable].sort((a, b) => {
    const pa = filePriority(a.filename);
    const pb = filePriority(b.filename);
    if (pa !== pb) return pa - pb;
    return (b.additions + b.deletions) - (a.additions + a.deletions);
  });

  const visible = sorted.slice(0, CHANGED_FILES_TABLE_LIMIT);
  const overflow = sorted.length - visible.length;

  const rows = visible.map(
    (f) => `| \`${f.filename}\` | +${f.additions}/-${f.deletions} | ${f.status} |`
  );
  const lines = [
    "| File | +/- | Status |",
    "| --- | --- | --- |",
    ...rows,
  ];
  if (overflow > 0) {
    lines.push("", `_…and ${overflow} more file(s)_`);
  }
  return lines.join("\n");
}

function buildDroppedDetailsBlock(droppedReviews) {
  if (!droppedReviews || droppedReviews.length === 0) return "";
  const items = droppedReviews
    .map((r) => {
      const desc = truncate(r.description ?? "", DROPPED_DESCRIPTION_LIMIT);
      const meta = `_${r.severity ?? "?"} / ${r.category ?? "?"}_`;
      return `- **${r.path}:${r.line}** — ${meta}: ${desc}`;
    })
    .join("\n");
  return [
    "<details>",
    `<summary>${droppedReviews.length} inline comment(s) could not be posted (line outside diff hunk)</summary>`,
    "",
    items,
    "</details>",
  ].join("\n");
}

function readIfExists(absPath) {
  try {
    return fs.readFileSync(absPath, "utf8");
  } catch {
    return "";
  }
}

function loadConventions(changedFiles) {
  const repoRoot = process.cwd();
  const sections = [];

  // REVIEW.md says what breaks in this repo; it goes first and wins over the guides below.
  // The style/general/api references are no longer sent: ESLint and Prettier enforce most of
  // them, and sending them pushed the bot toward convention nits instead of bugs.
  const review = readIfExists(path.join(repoRoot, "REVIEW.md"));
  const root = readIfExists(path.join(repoRoot, ".claude/CLAUDE.md"));

  if (review) sections.push(`## Review Rules (highest priority)\n${review}`);
  if (root) sections.push(`## Repository Overview\n${root}`);

  const touchesWeb = changedFiles.some((f) => f.startsWith("apps/web/"));
  const touchesAdmin = changedFiles.some((f) => f.startsWith("apps/admin/"));
  const touchesUi = changedFiles.some((f) => f.startsWith("packages/ui/"));

  if (touchesWeb) {
    const webMd = readIfExists(path.join(repoRoot, "apps/web/.claude/CLAUDE.md"));
    if (webMd) sections.push(`## apps/web Conventions\n${webMd}`);
  }
  if (touchesAdmin) {
    const adminMd = readIfExists(path.join(repoRoot, "apps/admin/.claude/CLAUDE.md"));
    if (adminMd) sections.push(`## apps/admin Conventions\n${adminMd}`);
  }
  if (touchesUi) {
    const uiMd = readIfExists(path.join(repoRoot, "packages/ui/.claude/CLAUDE.md"));
    if (uiMd) sections.push(`## packages/ui Conventions\n${uiMd}`);
  }

  return sections.join("\n\n---\n\n");
}

function annotateDiff(diff) {
  const lines = diff.split("\n");
  let currentNewLine = 0;
  const annotated = [];

  for (const line of lines) {
    if (line.startsWith("+++ b/")) {
      annotated.push(line);
    } else if (line.startsWith("@@")) {
      const match = line.match(/\+(\d+),/);
      if (match) currentNewLine = parseInt(match[1], 10) - 1;
      annotated.push(line);
    } else if (line.startsWith("+") && !line.startsWith("+++")) {
      currentNewLine++;
      annotated.push(`${line} (line:${currentNewLine})`);
    } else if (line.startsWith(" ")) {
      currentNewLine++;
      annotated.push(line);
    } else {
      annotated.push(line);
    }
  }
  return annotated.join("\n");
}

function buildAddedLineWhitelist(files) {
  const whitelist = new Map();

  for (const file of files) {
    if (!file.patch) continue;
    const lines = file.patch.split("\n");
    let currentNewLine = 0;
    const added = new Set();

    for (const line of lines) {
      if (line.startsWith("@@")) {
        const match = line.match(/\+(\d+)(?:,\d+)?/);
        if (match) currentNewLine = parseInt(match[1], 10) - 1;
      } else if (line.startsWith("+") && !line.startsWith("+++")) {
        currentNewLine++;
        added.add(currentNewLine);
      } else if (line.startsWith(" ")) {
        currentNewLine++;
      }
    }
    whitelist.set(file.filename, added);
  }
  return whitelist;
}

function splitDiffByFile(diff) {
  const fileBlocks = [];
  const lines = diff.split("\n");
  let current = null;

  for (const line of lines) {
    if (line.startsWith("diff --git ")) {
      if (current) fileBlocks.push(current);
      current = { header: line, path: null, body: [line] };
    } else if (current) {
      if (line.startsWith("+++ b/") && !current.path) {
        current.path = line.slice(6);
      }
      current.body.push(line);
    }
  }
  if (current) fileBlocks.push(current);
  return fileBlocks
    .filter((b) => b.path)
    .map((b) => ({ path: b.path, content: b.body.join("\n") }));
}

function buildPrioritizedDiff(annotatedDiff) {
  const blocks = splitDiffByFile(annotatedDiff);
  const filtered = blocks.filter((b) => !shouldSkip(b.path));
  const skipped = blocks.filter((b) => shouldSkip(b.path)).map((b) => b.path);

  filtered.sort((a, b) => filePriority(a.path) - filePriority(b.path));

  const truncated = [];
  let total = 0;
  const overflow = [];

  for (const block of filtered) {
    if (total + block.content.length > MAX_DIFF_LENGTH) {
      overflow.push(block.path);
      continue;
    }
    truncated.push(block.content);
    total += block.content.length;
  }

  return {
    diffText: truncated.join("\n"),
    skipped,
    overflow,
  };
}

function ghHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

async function fetchAllChangedFiles(owner, repo, pullNumber, token) {
  const all = [];
  let page = 1;
  while (true) {
    const res = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/files?per_page=100&page=${page}`,
      { headers: ghHeaders(token) }
    );
    if (!res.ok) throw new Error(`Failed to list PR files: ${res.status} ${await res.text()}`);
    const batch = await res.json();
    all.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return all;
}

const REVIEW_SCHEMA = {
  name: "code_review",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      summary: { type: "string" },
      reviews: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            path: { type: "string" },
            line: { type: "integer" },
            severity: { type: "string", enum: ["High", "Medium"] },
            type: { type: "string", enum: ["Request Changes", "Suggestion"] },
            category: {
              type: "string",
              enum: ["Stability", "Security", "Performance", "Logic", "Architecture"],
            },
            description: { type: "string" },
            suggestion: { type: "string" },
          },
          required: [
            "path",
            "line",
            "severity",
            "type",
            "category",
            "description",
            "suggestion",
          ],
        },
      },
    },
    required: ["summary", "reviews"],
  },
};

function buildSystemPrompt(conventions) {
  return `You are performing an automated Pull Request code review.

# Role
You are a **senior software engineer** with extensive production experience reviewing code in this specific monorepo. You MUST apply the project conventions below as primary criteria — do not give generic advice that contradicts them.

# Core Principles
1. **Skip Trivial Issues**: Ignore typos, formatting, subjective nitpicks, or very minor refactors. Focus ONLY on Medium/High severity issues (bugs, performance, security, architectural/convention violations).
2. **No Duplicate Reviews**: If a pattern is repeated, comment on the first occurrence only and mention it applies globally. Never review unmodified code.
3. **Actionable & Concise**: Always provide a concrete code snippet or clear instruction. No fluff.
4. **English Language**: All comments and the summary must be in **English**.
5. **Review Rules First**: The "Review Rules" section below lists the failures that matter in this repo and what not to comment on. Follow it over everything else. Flag a convention break only when it can cause a bug; lint-enforced style (formatting, import order, Tailwind classes) is never a finding.
6. **Evidence Required**: Every finding must point at an added/modified line and say what goes wrong at runtime or build time. If you cannot name the failure, drop the finding.
7. **Summary Starts With a Count**: Begin "summary" with the number of findings by severity, e.g. "2 High, 1 Medium", or "No issues found".

# Diff Annotation
- Lines starting with "+" are added/modified.
- Lines starting with " " are context lines (do NOT review these).
- Lines with "(line:N)" suffix: **N is the absolute line number in the new file**. Use exactly this value.

# Severity
- **High**: Runtime errors, security vulnerabilities, critical user-facing failures, major convention violations causing bugs.
- **Medium**: Performance degradation, maintainability/scalability concerns, significant logic flaws, convention violations.

# Output
Respond with JSON matching the provided schema. Fields:
- "summary": High-level overview of the PR's impact, quality, and main concerns.
- "path": Repository-relative path. NEVER include "a/" or "b/".
- "line": Absolute line number from the "(line:N)" marker. ONLY for added/modified lines.
- "type": "Request Changes" or "Suggestion".
- "category": Stability | Security | Performance | Logic | Architecture.
- If no significant issues: return an empty "reviews" array and a brief positive "summary".

---

# Project Conventions (binding)

${conventions || "(no conventions document found)"}
`;
}

function suggestionBlock(filePath, suggestion) {
  const lang = fenceLang(filePath);
  return `\`\`\`${lang}\n${suggestion}\n\`\`\``;
}

function formatCommentBody(item) {
  const normalizedPath = item.path.replace(/^[ab]\//, "");
  return `${MARKER_FULL}\n**[${item.severity}] ${item.type}** (${item.category})\n\n${item.description}\n\n**Suggestion:**\n${suggestionBlock(normalizedPath, item.suggestion)}`;
}

function bodyHasAnyMarker(body, markers) {
  if (!body) return false;
  return markers.some((m) => body.includes(m));
}

async function deletePreviousBotComments({ owner, repo, pullNumber, token, markers }) {
  const headers = ghHeaders(token);

  const issueRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/issues/${pullNumber}/comments?per_page=100`,
    { headers }
  );
  if (issueRes.ok) {
    const comments = await issueRes.json();
    for (const c of comments) {
      if (bodyHasAnyMarker(c.body, markers)) {
        await fetch(
          `https://api.github.com/repos/${owner}/${repo}/issues/comments/${c.id}`,
          { method: "DELETE", headers }
        );
      }
    }
  }

  let page = 1;
  while (true) {
    const res = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/comments?per_page=100&page=${page}`,
      { headers }
    );
    if (!res.ok) break;
    const batch = await res.json();
    for (const c of batch) {
      if (bodyHasAnyMarker(c.body, markers)) {
        await fetch(
          `https://api.github.com/repos/${owner}/${repo}/pulls/comments/${c.id}`,
          { method: "DELETE", headers }
        );
      }
    }
    if (batch.length < 100) break;
    page += 1;
  }
}

async function reactToTriggerComment({ owner, repo, commentId, token }) {
  if (!commentId) return;
  await fetch(
    `https://api.github.com/repos/${owner}/${repo}/issues/comments/${commentId}/reactions`,
    {
      method: "POST",
      headers: {
        ...ghHeaders(token),
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content: "eyes" }),
    }
  );
}

function stripMarkers(body) {
  if (!body) return "";
  let out = body;
  for (const marker of [MARKER_FULL, MARKER_SUMMARY, MARKER_REPLY]) {
    out = out.split(marker).join("");
  }
  return out;
}

function stripReplyCommand(body) {
  return (body ?? "").split(REPLY_COMMAND).join("").trim();
}

async function fetchReviewComment({ owner, repo, commentId, token }) {
  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/pulls/comments/${commentId}`,
    { headers: ghHeaders(token) }
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch review comment: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

async function fetchAllReviewComments({ owner, repo, pullNumber, token }) {
  const all = [];
  let page = 1;
  while (true) {
    const res = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/comments?per_page=100&page=${page}`,
      { headers: ghHeaders(token) }
    );
    if (!res.ok) throw new Error(`Failed to list review comments: ${res.status}`);
    const batch = await res.json();
    all.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return all;
}

async function reactToReviewComment({ owner, repo, commentId, token }) {
  if (!commentId) return;
  await fetch(
    `https://api.github.com/repos/${owner}/${repo}/pulls/comments/${commentId}/reactions`,
    {
      method: "POST",
      headers: { ...ghHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ content: "eyes" }),
    }
  );
}

async function postReviewCommentReply({ owner, repo, pullNumber, rootId, token, body }) {
  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/comments/${rootId}/replies`,
    {
      method: "POST",
      headers: { ...ghHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    }
  );
  if (!res.ok) {
    throw new Error(`Failed to post review comment reply: ${res.status} ${await res.text()}`);
  }
}

function buildReplySystemPrompt(conventions) {
  return `You are a **senior software engineer** responding to a follow-up in a Pull Request inline review thread.
The first message in the thread is your earlier automated review comment. A human teammate has replied — usually a question, a request for clarification, or pushback.

# How to respond
- Answer the latest message directly and concisely in **English**, using GitHub-flavored markdown.
- If the author demonstrates that your original concern does not apply (e.g. the behavior is intentional, or they provide context you lacked), say so plainly and withdraw the concern. Do NOT insist to save face.
- If your concern still stands, explain why with specific technical reasoning grounded in the code context and the project conventions below.
- Reference the project conventions when relevant; never contradict them.
- No greetings, no filler, no restating the question. Just the substantive answer.

---

# Project Conventions (binding)

${conventions || "(no conventions document found)"}
`;
}

async function runReply({ owner, repo, pullNumber, token, openaiApiKey, triggerCommentId }) {
  const trigger = await fetchReviewComment({ owner, repo, commentId: triggerCommentId, token });
  const rootId = trigger.in_reply_to_id || trigger.id;

  await reactToReviewComment({ owner, repo, commentId: triggerCommentId, token });

  const allComments = await fetchAllReviewComments({ owner, repo, pullNumber, token });
  const thread = allComments
    .filter((c) => c.id === rootId || c.in_reply_to_id === rootId)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

  const root = thread.find((c) => c.id === rootId) ?? trigger;
  const filePath = root.path ?? trigger.path;
  const diffHunk = root.diff_hunk ?? trigger.diff_hunk ?? "";

  const conversation = (thread.length > 0 ? thread : [trigger])
    .map((c) => {
      const who = c.user?.type === "Bot" ? "Reviewer (you, earlier)" : `@${c.user?.login}`;
      return `${who}:\n${stripMarkers(c.body).trim()}`;
    })
    .join("\n\n");

  const question = stripReplyCommand(trigger.body);
  const conventions = loadConventions(filePath ? [filePath] : []);
  const systemPrompt = buildReplySystemPrompt(conventions);
  const userPrompt = `File: \`${filePath ?? "(unknown)"}\`

Code context (diff hunk):
\`\`\`${fenceLang(filePath ?? "")}
${diffHunk}
\`\`\`

Review thread so far (oldest first):
${conversation}

The latest message to answer:
${question}

Write your reply now.`;

  console.log(`Reply mode — thread root #${rootId}, file ${filePath}, ${thread.length} thread comment(s).`);

  const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${openaiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: TEMPERATURE,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!openaiRes.ok) {
    const errorText = await openaiRes.text();
    console.error("OpenAI API Error:", errorText);
    throw new Error(`OpenAI API failed (${openaiRes.status})`);
  }

  const result = await openaiRes.json();
  if (result.usage) {
    console.log(
      `Tokens (reply) — prompt: ${result.usage.prompt_tokens}, completion: ${result.usage.completion_tokens}, total: ${result.usage.total_tokens}`
    );
  }

  const answer = result.choices[0].message.content.trim();
  await postReviewCommentReply({
    owner,
    repo,
    pullNumber,
    rootId,
    token,
    body: `${MARKER_REPLY}\n${answer}`,
  });
  console.log(`Posted reply to thread root #${rootId}.`);
}

async function run() {
  const token = process.env.GITHUB_TOKEN;
  const openaiApiKey = process.env.OPENAI_API_KEY;
  const githubRepository = process.env.GITHUB_REPOSITORY;
  const pullNumber = process.env.PR_NUMBER;
  const reviewMode =
    process.env.REVIEW_MODE === "summary"
      ? "summary"
      : process.env.REVIEW_MODE === "reply"
        ? "reply"
        : "full";
  const triggerCommentId = process.env.TRIGGER_COMMENT_ID;

  if (!token) throw new Error("Missing GITHUB_TOKEN");
  if (!openaiApiKey) throw new Error("Missing OPENAI_API_KEY");
  if (!githubRepository) throw new Error("Missing GITHUB_REPOSITORY");
  if (!pullNumber) throw new Error("Missing PR_NUMBER");

  const [owner, repo] = githubRepository.split("/");

  console.log(`Mode: ${reviewMode}, PR: #${pullNumber}, Trigger comment: ${triggerCommentId ?? "(none)"}`);

  if (reviewMode === "reply") {
    if (!triggerCommentId) throw new Error("Missing TRIGGER_COMMENT_ID for reply mode");
    return runReply({ owner, repo, pullNumber, token, openaiApiKey, triggerCommentId });
  }

  if (triggerCommentId) {
    await reactToTriggerComment({ owner, repo, commentId: triggerCommentId, token });
  }

  const files = await fetchAllChangedFiles(owner, repo, pullNumber, token);
  const changedPaths = files.map((f) => f.filename);

  if (reviewMode === "summary") {
    return runSummary({ owner, repo, pullNumber, token, openaiApiKey, files, changedPaths });
  }
  return runFull({ owner, repo, pullNumber, token, openaiApiKey, files, changedPaths });
}

async function runFull({ owner, repo, pullNumber, token, openaiApiKey, files, changedPaths }) {
  await deletePreviousBotComments({ owner, repo, pullNumber, token, markers: ALL_MARKERS });

  const lineWhitelist = buildAddedLineWhitelist(files);

  const diffRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.v3.diff",
      },
    }
  );
  if (!diffRes.ok) throw new Error(`Failed to fetch PR diff: ${diffRes.status}`);
  const rawDiff = await diffRes.text();
  const annotatedDiff = annotateDiff(rawDiff);
  const { diffText, skipped, overflow } = buildPrioritizedDiff(annotatedDiff);

  if (!diffText.trim()) {
    console.log("No reviewable changes after applying skip patterns.");
    await postIssueComment({
      owner,
      repo,
      pullNumber,
      token,
      body: `${MARKER_FULL}\n## AI Code Review\n\nNo reviewable source changes detected (lock files, generated files, or docs only).`,
    });
    return;
  }

  const conventions = loadConventions(changedPaths);
  const systemPrompt = buildSystemPrompt(conventions);

  console.log(
    `Reviewing ${changedPaths.length} changed files (skipped: ${skipped.length}, overflowed: ${overflow.length}). Conventions: ${conventions.length} chars.`
  );

  const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${openaiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: TEMPERATURE,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Review the following annotated git diff. Focus on convention violations and significant issues only.\n\n${diffText}`,
        },
      ],
      response_format: { type: "json_schema", json_schema: REVIEW_SCHEMA },
    }),
  });

  if (!openaiRes.ok) {
    const errorText = await openaiRes.text();
    console.error("OpenAI API Error:", errorText);
    throw new Error(`OpenAI API failed (${openaiRes.status})`);
  }

  const result = await openaiRes.json();
  if (result.usage) {
    console.log(
      `Tokens — prompt: ${result.usage.prompt_tokens}, completion: ${result.usage.completion_tokens}, total: ${result.usage.total_tokens}`
    );
  }

  const reviewData = JSON.parse(result.choices[0].message.content);

  const validReviews = [];
  const droppedReviews = [];
  for (const item of reviewData.reviews ?? []) {
    const normalizedPath = item.path.replace(/^[ab]\//, "");
    const allowedLines = lineWhitelist.get(normalizedPath);
    if (!allowedLines || !allowedLines.has(Number(item.line))) {
      droppedReviews.push({
        path: normalizedPath,
        line: Number(item.line),
        severity: item.severity,
        category: item.category,
        description: item.description,
      });
      continue;
    }
    validReviews.push({ ...item, path: normalizedPath });
  }
  if (droppedReviews.length > 0) {
    console.warn(
      `Dropped ${droppedReviews.length} out-of-range reviews:`,
      droppedReviews.map((r) => `${r.path}:${r.line}`)
    );
  }

  const comments = validReviews.map((item) => ({
    path: item.path,
    line: Number(item.line),
    side: "RIGHT",
    body: formatCommentBody(item),
  }));

  const summaryBody = buildFullSummaryBody({
    summary: reviewData.summary,
    skipped,
    overflow,
    droppedReviews,
    reviewCount: comments.length,
    files,
  });

  if (comments.length === 0) {
    await postIssueComment({ owner, repo, pullNumber, token, body: summaryBody });
    console.log("Posted summary-only comment (no inline issues).");
    return;
  }

  const reviewRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/reviews`,
    {
      method: "POST",
      headers: { ...ghHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ body: summaryBody, event: "COMMENT", comments }),
    }
  );

  if (reviewRes.ok) {
    console.log(`Posted review with ${comments.length} inline comments.`);
    return;
  }

  const reviewError = await reviewRes.text();
  console.error("Bulk review post failed:", reviewError);
  console.warn("Falling back to summary-only comment.");
  await postIssueComment({ owner, repo, pullNumber, token, body: summaryBody });
}

async function runSummary({ owner, repo, pullNumber, token, openaiApiKey, files, changedPaths }) {
  await deletePreviousBotComments({ owner, repo, pullNumber, token, markers: [MARKER_SUMMARY] });

  const reviewable = files.filter((f) => !shouldSkip(f.filename));
  if (reviewable.length === 0) {
    await postIssueComment({
      owner,
      repo,
      pullNumber,
      token,
      body: `${MARKER_SUMMARY}\n## AI Code Review (incremental)\n\nLatest push contains no reviewable source changes (lock/generated/docs only).\n\n> Run \`/review\` in a comment to trigger a full code review.`,
    });
    return;
  }

  const fileSummaries = reviewable
    .slice(0, 30)
    .map((f) => `- \`${f.filename}\` (+${f.additions}/-${f.deletions}, status: ${f.status})`)
    .join("\n");
  const more = reviewable.length > 30 ? `\n…and ${reviewable.length - 30} more file(s)` : "";

  const systemPrompt = `You produce a brief incremental summary of a Pull Request push.
Output exactly 1-3 sentences in English describing:
- What changed (which app/package, what kind of change)
- Notable scope (new feature, refactor, fix, config, etc.)

Do NOT review for bugs or suggest changes. Do NOT use bullet points. Be concise.`;

  const userPrompt = `Files changed in this push:\n${fileSummaries}${more}\n\nWrite the summary now.`;

  const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${openaiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: SUMMARY_MODEL,
      temperature: TEMPERATURE,
      max_tokens: 200,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!openaiRes.ok) {
    const errorText = await openaiRes.text();
    console.error("OpenAI API Error:", errorText);
    throw new Error(`OpenAI API failed (${openaiRes.status})`);
  }

  const result = await openaiRes.json();
  if (result.usage) {
    console.log(
      `Tokens (summary) — prompt: ${result.usage.prompt_tokens}, completion: ${result.usage.completion_tokens}, total: ${result.usage.total_tokens}`
    );
  }

  const summaryText = result.choices[0].message.content.trim();

  const filesTable = buildChangedFilesTable(files);
  const sections = [
    MARKER_SUMMARY,
    "## AI Code Review (incremental)",
    "",
    summaryText,
  ];
  if (filesTable) {
    sections.push("", "## Changed Files", "", filesTable);
  }
  sections.push("", "---", "", "- Run `/review` in a comment for a full convention-aware review.");
  const body = sections.join("\n");

  await postIssueComment({ owner, repo, pullNumber, token, body });
  console.log("Posted incremental summary comment.");
}

function buildFullSummaryBody({ summary, skipped, overflow, droppedReviews = [], reviewCount, files = [] }) {
  const parts = [
    MARKER_FULL,
    "## AI Code Review",
    "",
    summary || "No significant issues found.",
  ];

  const filesTable = buildChangedFilesTable(files);
  if (filesTable) {
    parts.push("", "## Changed Files", "", filesTable);
  }

  const notes = [];
  if (reviewCount > 0) notes.push(`Posted ${reviewCount} inline comment(s).`);
  if (skipped.length > 0) notes.push(`Skipped ${skipped.length} file(s) (lock/generated/docs).`);
  if (overflow.length > 0) notes.push(`${overflow.length} file(s) omitted due to size limit: ${overflow.slice(0, 5).join(", ")}${overflow.length > 5 ? "…" : ""}`);
  if (droppedReviews.length > 0) notes.push(`Dropped ${droppedReviews.length} review(s) targeting non-modified lines (details below).`);
  if (notes.length > 0) {
    parts.push("", "---", "", ...notes.map((n) => `- ${n}`));
  }

  const droppedBlock = buildDroppedDetailsBlock(droppedReviews);
  if (droppedBlock) {
    parts.push("", droppedBlock);
  }

  return parts.join("\n");
}

async function postIssueComment({ owner, repo, pullNumber, token, body }) {
  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/issues/${pullNumber}/comments`,
    {
      method: "POST",
      headers: { ...ghHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    }
  );
  if (!res.ok) {
    console.error("Failed to post issue comment:", await res.text());
  }
}

run().catch((err) => {
  console.error("Workflow failed:", err);
  process.exit(1);
});
