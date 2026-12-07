import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function SignupLayout({
  children,
}: LayoutProps<"/[locale]/signup">) {
  return children;
}
