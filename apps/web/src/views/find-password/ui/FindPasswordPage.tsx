"use client";

import { useState } from "react";

import { useTranslations } from "next-intl";

import GuestOnly from "@shared/lib/components/GuestOnly";

import { useRouter } from "@/i18n/navigation";

import {
  type FindPasswordMethod,
  FindPasswordHeader,
  FindPasswordTabs,
  ResetPasswordForm,
  VerificationForm,
} from "@features/find-password";

type Step = "verify" | "reset";

const REQUEST_DESCRIPTION_KEY_BY_METHOD: Record<FindPasswordMethod, string> = {
  email: "enter_used_email",
  phone: "enter_used_phone",
};

export function FindPasswordPage() {
  const t = useTranslations();
  const router = useRouter();
  const [method, setMethod] = useState<FindPasswordMethod>("email");
  const [step, setStep] = useState<Step>("verify");
  const [resetToken, setResetToken] = useState<string | null>(null);

  const handleVerified = ({
    token,
  }: {
    maskedAccount: string;
    token: string;
  }) => {
    setResetToken(token);
    setStep("reset");
  };

  const handleResetSuccess = () => {
    router.replace("/login");
  };

  return (
    <GuestOnly>
      <div className="max-sm:min-w-auto min-w-7xl">
        <div className="max:max-w-none w-103.5 pb-30.5 pt-34 max-sm:pb-22.5 mx-auto flex flex-col max-sm:w-auto max-sm:px-0 max-sm:pt-14">
          {step === "verify" || !resetToken ? (
            <>
              <FindPasswordHeader className="max-sm:mt-10.5 max-sm:order-2 max-sm:px-4 md:order-1" />
              <FindPasswordTabs
                className="md:mt-8.5 max-sm:order-1 md:order-2"
                onValueChange={setMethod}
                value={method}
              />
              <p className="text-body-3 mt-9.5 order-3 text-center font-medium leading-none text-black/80 max-sm:hidden">
                {t(REQUEST_DESCRIPTION_KEY_BY_METHOD[method])}
              </p>
              <div className="mt-7.5 max-sm:mt-9.5 order-4 max-sm:px-4">
                <VerificationForm
                  key={method}
                  method={method}
                  onVerified={handleVerified}
                />
              </div>
            </>
          ) : (
            <div className="max-sm:px-4">
              <FindPasswordHeader />
              <div className="mt-16">
                <ResetPasswordForm
                  onSuccess={handleResetSuccess}
                  token={resetToken}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </GuestOnly>
  );
}
