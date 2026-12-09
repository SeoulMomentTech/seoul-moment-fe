import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";
import type { LastNews } from "@shared/services/news";
import { SectionWithLabel } from "@shared/ui/section-with-label";

import { Link } from "@/i18n/navigation";

import { MegazineSlide } from "@widgets/megazine-slide";
import { MoreMagazineList } from "@widgets/more-magazine";

import { RelatedEmpty } from "./RelatedEmpty";

interface RelatedListProps {
  lastNews: LastNews[];
  type: "news" | "article";
}

export function RelatedList({ lastNews, type }: RelatedListProps) {
  const t = useTranslations();
  const isEmpty = lastNews.length === 0;

  return (
    <div className={cn("min-w-7xl mx-auto bg-black/5", "max-sm:min-w-auto")}>
      <SectionWithLabel
        className={cn(
          "w-7xl py-25 mx-auto",
          "max-sm:py-12.5 max-sm:w-full max-sm:px-5",
        )}
        label={
          <div className="mb-7.5 flex w-full items-end justify-between max-sm:mb-5">
            <h3 className="text-title-2 max-sm:text-title-4">
              <b>{t("explore_more_content")}</b>
            </h3>
            {!isEmpty && (
              <Link
                className="text-body-3 max-sm:text-body-4 hover:underline"
                href="/news"
              >
                More
              </Link>
            )}
          </div>
        }
      >
        {isEmpty ? (
          <RelatedEmpty type={type} />
        ) : (
          <>
            <MoreMagazineList magazines={lastNews} type={type} />
            <MegazineSlide magazines={lastNews} type={type} />
          </>
        )}
      </SectionWithLabel>
    </div>
  );
}
