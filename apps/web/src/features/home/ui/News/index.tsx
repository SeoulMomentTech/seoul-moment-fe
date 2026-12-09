import { Suspense } from "react";

import { getLocale } from "next-intl/server";
import { ErrorBoundary } from "react-error-boundary";

import { cn } from "@shared/lib/style";
import { getNewsList } from "@shared/services/news";
import { SectionWithLabel } from "@shared/ui/section-with-label";

import type { LanguageType } from "@/i18n/const";

import { Skeleton } from "@seoul-moment/ui";

import { News as NewsClient } from "./News.client";

export default async function News() {
  const locale = (await getLocale()) as LanguageType;
  const promise = getNewsList({ count: 9, languageCode: locale });

  return (
    // 섹션 하나의 요청이 실패해도 홈 전체가 에러 페이지로 넘어가지 않게 그 섹션만 뺀다
    <ErrorBoundary fallback={null}>
      <Suspense fallback={<NewsSkeleton />}>
        <NewsClient promise={promise} />
      </Suspense>
    </ErrorBoundary>
  );
}

function NewsSkeleton() {
  return (
    <SectionWithLabel
      className={cn("w-7xl pt-25", "max-sm:pt-12.5 max-sm:w-full")}
      label={
        <div
          className={cn(
            "mb-7.5 flex w-full items-end justify-between",
            "max-sm:mb-5 max-sm:px-5",
          )}
        >
          <h3 className="text-title-2 max-sm:text-title-4">
            <b>NEWS</b>
          </h3>
        </div>
      }
    >
      <div
        className={cn(
          "flex justify-between gap-10",
          "max-sm:w-full max-sm:flex-col",
        )}
      >
        <div
          className={cn(
            "h-149 w-115 relative",
            "max-sm:h-114.25 max-sm:w-full",
          )}
        >
          <Skeleton className="h-full w-full" />
          <div className="px-7.5 pb-12.5 absolute bottom-0 left-0 right-0">
            <div className="flex flex-col gap-4">
              <Skeleton className={cn("w-65 h-6", "max-sm:w-55 max-sm:h-5")} />
              <Skeleton
                className={cn("h-4 w-[320px]", "max-sm:h-3.5 max-sm:w-60")}
              />
              <Skeleton className={cn("w-70 h-4", "max-sm:hidden")} />
            </div>
            <div className="mt-5 flex gap-3">
              <Skeleton className="w-35 h-3.5" />
            </div>
          </div>
        </div>
        <div className="flex justify-start max-sm:justify-end">
          <div
            className={cn(
              "h-149 w-92.5 flex flex-col gap-5",
              "max-sm:h-108.75 max-sm:w-66 max-sm:flex max-sm:justify-end max-sm:px-5",
            )}
          >
            <Skeleton className={cn("h-124.5 w-full", "max-sm:h-85.5")} />
            <div className="flex flex-col gap-3">
              <Skeleton className="w-55 max-sm:w-50 h-5" />
              <Skeleton className="w-70 max-sm:w-55 h-4" />
              <Skeleton className="w-50 max-sm:w-45 h-4" />
            </div>
            <Skeleton className="w-30 h-3.5" />
          </div>
        </div>
        <div>
          <div
            className={cn(
              "h-149 w-92.5 flex flex-col gap-5",
              "max-sm:h-108.75 max-sm:w-66 max-sm:flex max-sm:justify-end max-sm:px-5",
            )}
          >
            <Skeleton className={cn("h-124.5 w-full", "max-sm:h-85.5")} />
            <div className="flex flex-col gap-3">
              <Skeleton className="w-55 max-sm:w-50 h-5" />
              <Skeleton className="w-70 max-sm:w-55 h-4" />
              <Skeleton className="w-50 max-sm:w-45 h-4" />
            </div>
            <Skeleton className="w-30 h-3.5" />
          </div>
        </div>
      </div>
    </SectionWithLabel>
  );
}
