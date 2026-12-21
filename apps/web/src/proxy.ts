import { NextResponse, type NextRequest } from "next/server";
import { hasLocale } from "next-intl";
import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

/** next-intl 이 로케일 경로를 지날 때 남기는 쿠키 (세션 쿠키) */
const LOCALE_COOKIE = "NEXT_LOCALE";

const detectLocale = (req: NextRequest): (typeof routing.locales)[number] => {
  // 결제 후 서버가 로케일 없이 `/payment/result` 로 돌려보내는 것처럼, 프리픽스 없는 진입은
  // 사용자가 마지막으로 보던 언어를 이어가야 한다. 브라우저 언어는 그다음이다.
  const cookieLocale = req.cookies.get(LOCALE_COOKIE)?.value;
  if (hasLocale(routing.locales, cookieLocale)) return cookieLocale;

  const acceptLanguage =
    req.headers.get("accept-language")?.toLowerCase() || "";

  if (acceptLanguage.startsWith("ko")) return "ko";
  if (acceptLanguage.startsWith("zh")) return "zh-TW";
  return "en";
};

export default function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // 이미 /{locale}로 시작하면 next-intl만 통과
  if (
    (routing.locales as readonly string[]).some((l) =>
      pathname.startsWith(`/${l}`),
    )
  ) {
    return intl(req);
  }

  return NextResponse.redirect(
    new URL(`/${detectLocale(req)}${pathname}${search}`, req.url),
  );
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
