import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";
import Divider from "@shared/ui/divider";

import { InquiryForm, KakaoQR, LineQR } from "@features/inquiry";

export function InquiryPage() {
  const t = useTranslations();

  return (
    <div className="gap-51.25 pb-25 max-sm:pb-12.5 flex">
      <div
        className={cn(
          "w-157.5 flex flex-col gap-10",
          "max-sm:w-full max-sm:gap-9 max-sm:pt-5",
        )}
      >
        <div>
          <h2 className="text-title-2 mb-4 font-bold max-sm:text-[28px]">
            We’re Waiting for
            <br />
            Our Moment
          </h2>
          <p className="text-body-3 mb-7.5 text-black/40 max-sm:mb-5">
            {t("contact_us_subtitle")}
          </p>
          <div
            className={cn(
              "text-body-3 flex items-center",
              "max-sm:text-body-4 max-sm:flex-col max-sm:gap-4 max-sm:text-black/60",
              "max-sm:items-start",
            )}
          >
            <p className="flex items-center gap-2">
              <span>✉</span> {t("customer_support_feedback")}
            </p>
            <Divider className="block bg-black/40 max-sm:hidden" />
            <p className="flex items-center gap-2">
              <span>🤝</span> {t("partnerships_collaboration")}
            </p>
            <Divider className="block bg-black/40 max-sm:hidden" />
            <p className="flex items-center gap-2">
              <span>🎥</span> {t("partnerships_proposal")}
            </p>
          </div>
        </div>
        <InquiryForm />
      </div>
      <div className="w-30 flex flex-col gap-4 max-sm:hidden">
        <LineQR />
        <KakaoQR />
      </div>
    </div>
  );
}
