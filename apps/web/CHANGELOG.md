# Changelog

All notable changes to `@seoul-moment/web` are documented here.

## 1.5.2 — 2026-12-03

### Fixes

- Stop find-password fields overflowing on narrow screens (`14eddd50`)

## 1.5.1 — 2026-12-02

### Fixes

- Send phone numbers to SMS verification APIs without the plus sign (`2f7f573d`)

### Other

- Update @line/liff to 2.32.0 (`48a8ba66`)

## 1.5.0 — 2026-12-02

### Features

- Show cancellation-requested badge on order list and detail (`06b2c378`)
- Add order cancellation request and refund status to order detail (`2d454c90`)
- Add mobile back link and favorites to mypage navigation (`fd3891ad`)
- Add mypage order history and delivery progress on order detail (`cf2984b2`)
- Switch the cart side panel to the user/cart/preview endpoint (`280272da`)
- Compute the cart side panel from the selected lines via order preview (`9170a5bf`)
- Wire the cart benefit progress card and show the international shipping discount (`d94cc710`)
- Restyle the cart order summary and add benefit progress components (`f952495b`)
- Add order list API and sync order/cart types with swagger (`157b4c40`)
- Open the payment page in the same tab on desktop outside local dev (`f79dea9e`)
- Enable LINE Pay checkout (`1afb3a9c`)
- Add the order detail page and link it from the payment result screens (`ef93e232`)
- Redesign the payment waiting and result screens as centered status cards (`bddead46`)
- Open the ECPay payment page in a new tab on desktop and show a waiting state on the order sheet (`bb749fa1`)
- Add the payment result page with checking, paid, deposit-waiting, and failed states (`c1d678d3`)
- Wire the pay button to the ECPay flow with stock-shortage and external-browser waiting states (`b50bb540`)
- Add the order submit flow: create order, start ECPay payment, open the payment window (`99f6cf3e`)
- Add submit-time invoice check, store expiry control, and disable LINE Pay for now (`015bb44e`)
- Remember the pending order per order sheet input to avoid duplicate orders (`6f939fba`)
- Share LIFF init and add the payment window branch for LINE (`6c3822aa`)
- Expose error body data and poll payment results while READY (`173294a3`)
- Localize the e-invoice section title in ko and en (`8fbb77dc`)
- Wire the e-invoice section into the order page and the map round-trip draft (`88102595`)
- Add the e-invoice section with per-type inputs and check status to the order form (`e8be95a4`)
- Add the e-invoice form model with blur-time checks and submit mapping (`9b67c8fc`)
- Carry e-invoice values in the order draft (`28cbf8ec`)
- Add e-invoice form schema, submit mapping, and i18n keys for the order form (`cb124193`)
- Show a dashed empty card and chip arrows while no cvs store is chosen (`628188b5`)
- Send the order query along with the cvs map returnUrl (`9a59a42b`)
- Wire shipping method selection into the order page (`0f99d9d9`)
- Add shipping method tabs and cvs pickup panel to the order form (`544f0c3f`)
- Add shipping method, cvs pickup state, and draft restore to the order form model (`a7ca2be4`)
- Handle the cvs map return on the order page (`520ccc32`)
- Add session draft for the order form round trip (`43e9be94`)
- Add cvs pickup schema and chain labels for the order form (`bc2b1fce`)
- Add order payment, logistics, and invoice API services and hooks (`f931d54a`)

### Fixes

- Match Switch state styles to Radix data-state attributes (`b51a317c`)
- Keep the home page up when a section request fails (`8ce4d872`)
- Lift the chatbot launcher above the product buy bar and label the mobile login entry (`3f9cc324`)
- Let Button asChild style the child itself so the whole button is clickable (`7d8fba52`)
- Restore the payment type import dropped during the deposit info move (`175750b3`)
- Keep text sizes on payment notices, drop the duplicate amount pill, and show the LINE hint only to guests (`81b505d4`)
- Keep the pay button closed while leaving for ECPay, key pending orders on a fresh preview, and keep the last result on a failed poll (`43de23a8`)
- Keep the e-invoice status line a stable live region, mark server-rejected inputs invalid, and block submit on server field errors (`2608e05c`)
- Let users reselect a cvs store, retry failed store lookups, and hide the empty flash on return (`45c9cbde`)
- Clear the cvs return redirect state once the order source matches (`bfd48df7`)
- Ask for the estimated shipping fee without cvs fields until a store is chosen (`7b31d3ec`)

### Other

- Sync locales from sheet (`1b2c0c1e`, `ba056a2f`, `54caee51`, `88df41f2`, `2b31b23f`)
- Move bank names, Taipei time, and the deposit info block into entities/payment (`0710327a`)
- Center the payment status cards vertically instead of pinning them under the header (`32a9ef95`)
- Note the localhost returnUrl allowance on the cvs map params (`c20fd29a`)
- Pin percent-encoding of the cvs map returnUrl (`72b10e28`)

## 1.4.3 — 2026-10-21

### Fixes

- Return a real 307 from the promotion entry URL (`11b78628`)
- Add canonical and hreflang to brand promotion pages (`ad09883e`)
- Add canonical and hreflang metadata to contact page (`f6ee8b74`)
- Raise product gallery image quality to 90 (`e1f71ed4`)
- Keep product images sharp in gallery and zoom modal (`bf54bd2c`)

`bf54bd2c` and `e1f71ed4` reached production untagged on 2026-10-20 with the admin v0.4.1
release and are recorded here.

## 1.4.2 — 2026-10-14

### Fixes

- Emit per-locale sitemap entries with real lastmod (`e8a1fed7`)
- Link mobile my page info menu to its sub pages (`7c7ea3b2`). It reached production
  untagged on 2026-10-13, together with `fc082102` and `11cbddf6`.

### Other

- Remove cart menu from mypage sidebar (`11cbddf6`)
- Sync locales from sheet (`d59f4f7d`, `fc082102`)

## 1.4.1 — 2026-10-07

### Reverts

- Revert the guest cart (`ed12529a`). It reached production untagged on 2026-09-22
  (`00506ff`) and is removed again here; signed-out visitors can no longer use the cart.

### Other

- Split design tokens into tokens.css (`aa6ed6b4`)
- Sync locales from sheet (`428a1101`)

## 1.4.0 — 2026-09-16

### Features

- Drive the order sheet from a single order source (`40af9df`)
- Add a buy-now entry point to product detail (`386b184`)

### Fixes

- Let a variant be picked again after its line is removed (`e6dcbf2`)
- Keep the order sheet rendered while a new address is priced (`cd6a469`)

## 1.3.0 — 2026-09-16

### Features

- Add the order form page (`057b362`)
- Link the cart order button to the order form (`3e76282`)
- Enable the order pay button once the address is complete (`12df609`)

### Fixes

- Repair the order shipping fields flagged in the UI review (`1456823`)
- Normalise the order phone number to one +886 form (`da62c84`)
- Let the cart order CTA fill its whole button (`9ef239c`)
- Put the order page behind a suspense boundary (`7de03ee`)

### Other

- Lift the shared user queries and region data out of mypage (`efb2508`)
- Drop the order agreement section (`04fc3e5`)
- Drop the disabled buy-now button from product detail (`dd7c222`)
- Correct the order mockup shipping fee and add the agreement section (`78f6276`)
- Sync locales from sheet (`ed79faf`)

## 1.2.0 — 2026-09-14

### Features

- Add the cart and order API services (`6cf582e`)
- Add the user cart query and mutation hooks (`f580934`)
- Drive the cart from the server cart API (`613bd56`)
- Add cart lines in one batched request (`a490168`)
- Drive the cart badge from the server count (`dc133b2`)
- Add a save-for-later cart (`589be37`)
- Slide the cart's recently-viewed row with prev/next on PC (`3986e7b`)
- Surface sold-out and low stock across the cart flow (`5256868`)
- Label the cart shipping fee as a main-island estimate (`196321e`)
- Add options and quantity to the product page, and wire it to the cart (`2f16e20`)
- Pick a cart SKU from one combination select (`283a4f6`)
- Generate OptionType from the product option API (`5c5c557`)
- Cc the verified address on contact inquiries (`91a55b9`)

### Fixes

- Repair the product build broken by the option type migration (`9e6ba01`)
- Count only selectable lines in the brand checkbox (`a1ccd92`)
- Pin the product page control height so the CTA row lines up (`e6687ed`)
- Render season collection description line breaks as paragraphs (`b9ce021`)
- Handle CRLF and CR in splitLineBreaks (`d34aafa`)
- Drop empty lines and use stable keys in SeasonCollection (`ea065c4`)
- Align PromotionDetailLoading with the real render (`b063c72`)

### Other

- Extract ProductDetailInfo from the product detail page (`9a51d02`)
- Extract ProductPrice from the product detail page (`877549d`)
- Use spacing scale instead of arbitrary values on ProductPage (`b0164c5`)
- Document the cart domain (`ea2970d`)
- Sync locales from sheet (`ac89a5b`, `a6e5c67`, `e690549`, `45e93d4`)

## 1.1.2 — 2026-08-31

### Other

- Use Tailwind spacing scale in PrimeSection (`1b53077`)

## 1.1.1 — 2026-08-31

### Fixes

- Enable ISR on the home page to unfreeze build-time data (`095ef3e`)

## 1.1.0 — 2026-08-27

### Features

- Add LINE SNS auth API and mutation hooks (`762e6e8`)
- Wire up LINE login UI on top of the SNS auth flow (`10a0dcc`)
- Add LINE email-verification step API and hooks (`5e8dc4c`)
- Verify a LINE email inside the SNS signup form (`c155bdc`)
- Label the nickname field on the SNS signup form (`357facd`)
- Let the signup submit decide whether a LINE email is taken (`582b76b`)
- Add an error-info util and read the server message through it (`a4ec27d`)

### Fixes

- Complete the LINE login handshake after the LIFF redirect (`c8c6dac`)
- Surface the server message when SNS login fails (`5d72bb0`)
- Drop the One Tap prompt moments FedCM no longer reports (`458d2cb`)
- Route the LINE email verify response through the link-confirm branch (`8a0a0bd`)
- Keep standard scrollbar properties behind a `@supports` guard (`7cb6a5e`)

### Other

- Model SNS signup state as tagged unions (`d454050`)
- Move toasts to the top center (`91f0ea8`)
- Centralize shared versions in a pnpm catalog (`1459e29`)
- Sync locales from sheet (`f38153a`)
- Sync SNS auth notes with the current flow (`e02ee6f`)

## 1.0.0 — 2026-08-19

First tagged release. Establishes the versioning baseline for `@seoul-moment/web`;
everything up to this point shipped through untagged `develop` → `main` promotions.

No functional changes in this release — the `main..develop` range contains only
repository tooling (`.claude/skills/release-deployer/SKILL.md`) and the root
`package.json` version bump. No `apps/web/**` path changed, so Netlify will not
rebuild the web app.
