import type { Metadata } from "next";

import { LoginPage } from "@/views/login";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function Login() {
  return <LoginPage />;
}
