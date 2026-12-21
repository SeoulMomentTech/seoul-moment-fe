// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import proxy from "./proxy";

const request = (
  path: string,
  { cookie, acceptLanguage }: { cookie?: string; acceptLanguage?: string } = {},
) =>
  new NextRequest(`https://seoulmoment.com.tw${path}`, {
    headers: {
      ...(cookie ? { cookie } : {}),
      ...(acceptLanguage ? { "accept-language": acceptLanguage } : {}),
    },
  });

const redirectedTo = (res: Response) =>
  new URL(res.headers.get("location") ?? "").pathname +
  new URL(res.headers.get("location") ?? "").search;

describe("proxy — 로케일 경로", () => {
  it("브라우저 언어와 다른 로케일을 보면 NEXT_LOCALE 쿠키를 남긴다", () => {
    const res = proxy(request("/zh-TW/order", { acceptLanguage: "en-US,en" }));

    expect(res.cookies.get("NEXT_LOCALE")?.value).toBe("zh-TW");
  });
});

describe("proxy — 로케일 없는 경로", () => {
  it("결제 결과로 돌아오면 마지막으로 보던 언어(NEXT_LOCALE)를 유지한다", () => {
    const res = proxy(
      request("/payment/result?h=abc", {
        cookie: "NEXT_LOCALE=zh-TW",
        acceptLanguage: "en-US,en;q=0.9",
      }),
    );

    expect(res.status).toBe(307);
    expect(redirectedTo(res)).toBe("/zh-TW/payment/result?h=abc");
  });

  it("쿠키가 없으면 브라우저 언어로 정한다", () => {
    expect(
      redirectedTo(proxy(request("/cart", { acceptLanguage: "ko-KR,ko" }))),
    ).toBe("/ko/cart");
    expect(
      redirectedTo(proxy(request("/cart", { acceptLanguage: "zh-TW" }))),
    ).toBe("/zh-TW/cart");
    expect(redirectedTo(proxy(request("/cart")))).toBe("/en/cart");
  });

  it("지원하지 않는 쿠키 값은 무시한다", () => {
    expect(
      redirectedTo(
        proxy(
          request("/cart", { cookie: "NEXT_LOCALE=ja", acceptLanguage: "ko" }),
        ),
      ),
    ).toBe("/ko/cart");
  });
});
