import { Suspense } from "react";

import { getLocale } from "next-intl/server";
import { ErrorBoundary } from "react-error-boundary";

import { cn } from "@shared/lib/style";
import { getProductList } from "@shared/services/product";
import { SectionWithLabel } from "@shared/ui/section-with-label";

import type { LanguageType } from "@/i18n/const";

import { Skeleton } from "@seoul-moment/ui";

import { NowOnSale as NowOnSaleClient } from "./NowOnSale.client";

export default async function NowOnSale() {
  const locale = (await getLocale()) as LanguageType;
  const promise = getProductList({
    page: 1,
    count: 12,
    languageCode: locale,
    mainView: true,
  });

  return (
    // 섹션 하나의 요청이 실패해도 홈 전체가 에러 페이지로 넘어가지 않게 그 섹션만 뺀다
    <ErrorBoundary fallback={null}>
      <Suspense fallback={<NowOnSaleSkeleton />}>
        <NowOnSaleClient promise={promise} />
      </Suspense>
    </ErrorBoundary>
  );
}

function NowOnSaleSkeleton() {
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
            <b>Now On Sale</b>
          </h3>
        </div>
      }
    >
      <div
        className={cn(
          "grid grid-cols-4 gap-x-5 gap-y-10",
          "max-sm:scrollbar-hide max-sm:flex max-sm:gap-4 max-sm:overflow-x-auto max-sm:px-5",
        )}
      >
        {["1", "2", "3", "4"].map((key) => (
          <div className="flex flex-col gap-2.5" key={`skeleton-${key}`}>
            <Skeleton className={cn("h-76.25 w-76.25", "max-sm:size-52")} />
            <div className="flex flex-col gap-2">
              <Skeleton className="w-30 h-5" />
              <Skeleton className="h-4.5 w-50" />
            </div>
            <Skeleton className="h-4.5 w-25" />
          </div>
        ))}
      </div>
    </SectionWithLabel>
  );
}
