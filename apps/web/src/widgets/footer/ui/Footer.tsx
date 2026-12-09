import Image from "next/image";
import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";

import { Link } from "@/i18n/navigation";

const styleMap = {
  desktop: "min-h-104 min-w-7xl px-10",
  mobile: "max-sm:min-h-107.25 max-sm:px-5 max-sm:min-w-full",
};

export function Footer() {
  const t = useTranslations();

  return (
    <footer
      className={cn(
        "flex flex-col",
        "w-full bg-black font-medium text-white",
        styleMap.desktop,
        styleMap.mobile,
      )}
    >
      <div className={cn("mx-auto w-full max-w-7xl")}>
        <div
          className={cn(
            "min-h-57 gap-15 py-15 flex",
            "max-sm:pb-5 max-sm:pt-10",
          )}
        >
          <div className={cn("gap-15 flex", "max-sm:flex-col max-sm:gap-10")}>
            <div
              className={cn(
                "w-95 gap-7.5 flex flex-col",
                "max-sm:text-body-3 max-sm:w-auto max-sm:gap-5",
              )}
            >
              <Link href="/about">{t("about")}</Link>
              <Link href="/contact">{t("contact")}</Link>
              <Link href="/policy">{t("policy")}</Link>
              <Link href="/terms">{t("terms")}</Link>
            </div>
            <div
              className={cn(
                "w-95 gap-7.5 flex flex-col",
                "max-sm:w-auto max-sm:gap-6",
              )}
            >
              <p className="max-sm:text-body-3 font-semibold">
                {t("customer_service")}
              </p>
              <p className="max-sm:text-body-4">
                {t("mon_to_fri")} 09:00~18:00
              </p>
            </div>
          </div>
          <div className="flex h-fit flex-1 justify-end gap-2.5">
            <a
              className={cn("flex items-center", "max-sm:h-9 max-sm:w-9")}
              href="https://www.threads.com/@seoul_moment_tw"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Image
                alt="Seoul Moment Threads"
                height={50}
                src="/sns/thread.svg"
                width={50}
              />
            </a>
            <a
              className={cn("flex items-center", "max-sm:h-9 max-sm:w-9")}
              href="https://www.instagram.com/seoul_moment_tw"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Image
                alt="Seoul Moment Instagram"
                height={50}
                src="/sns/insta.svg"
                width={50}
              />
            </a>
          </div>
        </div>
        <div className={cn("flex flex-col py-10 text-white/80")}>
          <div className={cn("mb-5 font-semibold", "max-sm:text-body-3")}>
            {t("seoulmoment")}
          </div>
          <div
            className={cn(
              "text-body-3 mb-5 flex items-center",
              "max-sm:text-body-4 max-sm:mb-2.5 max-sm:flex-col max-sm:items-start max-sm:gap-2.5",
            )}
          >
            <div className="flex">
              <span>{t("business_license_number")}: 00148871</span>
              <div className="mx-2.5 h-2 w-px bg-white/45" />
              <span>{t("ceo-info")}</span>
            </div>
            <div className="mx-2.5 h-2 w-px bg-white/45 max-sm:hidden" />
            <span>{t("address")}</span>
          </div>
          <div
            className={cn(
              "text-body-3 flex items-center",
              "max-sm:text-body-4 max-sm:flex-col max-sm:items-start max-sm:gap-2.5",
            )}
          >
            <span>Email: seoulmomentkr@gmail.com</span>
            <div className="mx-2.5 h-2 w-px bg-white/45 max-sm:hidden" />
            <span>Line Customer Service ID : seoulmoment</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
