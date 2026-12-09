import { Suspense } from "react";

import { getLocale } from "next-intl/server";

import { cn } from "@shared/lib/style";
import { getNewsDashboard } from "@shared/services/news";

import type { LanguageType } from "@/i18n/const";

import { Skeleton } from "@seoul-moment/ui";

import { NewsPageContent } from "./NewsPageContent";

export async function NewsPage() {
  const locale = (await getLocale()) as LanguageType;
  const promise = getNewsDashboard({ languageCode: locale });

  return (
    <Suspense fallback={<NewsPageSkeleton />}>
      <NewsPageContent promise={promise} />
    </Suspense>
  );
}

function NewsPageSkeleton() {
  return (
    <section
      className={cn(
        "mt-26.5 h-120 w-7xl mx-auto flex gap-10",
        "max-sm:gap-12.5 max-sm:h-auto max-sm:w-full max-sm:flex-col",
        "max-sm:mt-14",
      )}
    >
      <Skeleton className={cn("h-120 w-184.5", "max-sm:h-150 max-sm:w-full")} />
      <div className={cn("flex flex-1 flex-col gap-5", "max-sm:px-5")}>
        {["a", "b", "c", "d"].map((key) => (
          <Skeleton className="h-22.5 w-full" key={`news-skeleton-${key}`} />
        ))}
      </div>
    </section>
  );
}
