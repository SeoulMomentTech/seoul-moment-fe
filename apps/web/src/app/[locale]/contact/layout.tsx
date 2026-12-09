import type { PropsWithChildren } from "react";

import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

import { cn } from "@shared/lib/style";

import { Link } from "@/i18n/navigation";

export async function generateMetadata() {
  try {
    const t = await getTranslations();

    return {
      title: t("seo_contact_us_title"),
      description: t("seo_contact_us_description"),
    };
  } catch {
    return {};
  }
}

export default function ContactLayout({ children }: PropsWithChildren) {
  const t = useTranslations();

  return (
    <section
      className={cn(
        "w-7xl pt-26.5 mx-auto",
        "flex gap-5 px-5",
        "max-sm:w-full max-sm:flex-col max-sm:pt-14",
        "max-sm:px-0",
      )}
    >
      <aside
        className={cn(
          "min-w-76.25 flex flex-col gap-10",
          "max-sm:flex-row",
          "max-sm:border-b max-sm:border-b-black/10 max-sm:px-5",
        )}
      >
        <h2 className="text-[28px] font-bold max-sm:hidden">Contact</h2>
        <div className="flex flex-col">
          <Link
            className={cn(
              "font-semibold",
              "max-sm:text-body-3 max-sm:border-b max-sm:border-b-black max-sm:pb-4 max-sm:pt-2.5",
            )}
            href="/contact"
          >
            {t("contact_us")}
          </Link>
        </div>
      </aside>
      <div className="px-0 max-sm:px-5">{children}</div>
    </section>
  );
}
