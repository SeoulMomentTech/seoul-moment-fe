import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function MypageLayout({
  children,
}: LayoutProps<"/[locale]/mypage">) {
  return children;
}
