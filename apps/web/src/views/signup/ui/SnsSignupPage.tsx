"use client";

import { useTranslations } from "next-intl";

import { SnsSignupForm } from "@features/signup/ui/SnsSignupForm";
import GuestOnly from "@shared/lib/components/GuestOnly";

import { VStack } from "@seoul-moment/ui";

export function SnsSignupPage() {
  const t = useTranslations();

  return (
    <GuestOnly>
      <VStack className="pb-30.5 pt-34 max-md:pb-12.5 max-md:pt-26.5 w-full px-4">
        <VStack className="max-w-103.5 w-full">
          <h1 className="text-title-3 w-full font-semibold leading-tight">
            {t("signup_with_sns")}
          </h1>
          <p className="text-body-3 w-full pt-3 leading-normal text-black/60">
            {t("enter_your_nickname")}
          </p>
          <SnsSignupForm />
        </VStack>
      </VStack>
    </GuestOnly>
  );
}
