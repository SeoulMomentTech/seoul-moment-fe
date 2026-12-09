"use client";

import GuestOnly from "@shared/lib/components/GuestOnly";

import {
  LoginForm,
  LoginHeader,
  LoginTerms,
  Register,
  SocialLoginButtons,
} from "@features/login";
import { VStack } from "@seoul-moment/ui";

export function LoginPage() {
  return (
    <GuestOnly>
      <VStack className="pb-30.5 pt-34 max-md:pb-12.5 max-md:pt-26.5 w-full px-4">
        <VStack className="max-w-103.5 w-full">
          <LoginHeader />
          <LoginForm />
          <LoginTerms />
          <SocialLoginButtons />
          <Register />
        </VStack>
      </VStack>
    </GuestOnly>
  );
}
