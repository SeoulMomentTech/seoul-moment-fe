import type { Metadata } from "next";

import { FindPasswordPage } from "@/views/find-password";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function FindPassword() {
  return <FindPasswordPage />;
}
