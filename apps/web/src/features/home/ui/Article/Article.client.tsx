"use client";

import { use } from "react";

import { FileTextIcon } from "lucide-react";

import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";
import type { Article, getArticleList } from "@shared/services/article";
import { Empty } from "@shared/ui/empty";
import { SectionWithLabel } from "@shared/ui/section-with-label";

import { Skeleton } from "@seoul-moment/ui";

import { ArticleList } from "./ArticleList";
import { ArticleSlide } from "./ArticleSlide";

interface ArticleProps {
  promise: ReturnType<typeof getArticleList>;
}

export function Article({ promise }: ArticleProps) {
  const res = use(promise);
  const list = res.data.list;

  return (
    <SectionWithLabel
      className="w-7xl pt-25 max-sm:py-12.5 max-sm:w-full max-sm:px-5"
      label={
        <div
          className={cn(
            "mb-7.5 flex w-full items-end justify-between",
            "max-sm:mb-5",
          )}
        >
          <h3 className="text-title-2 max-sm:text-title-4">
            <b>Article</b>
          </h3>
        </div>
      }
    >
      <ArticleContents data={list} />
    </SectionWithLabel>
  );
}

interface ArticleContentsProps {
  data: Article[];
}

export function ArticleContents({ data }: ArticleContentsProps) {
  const t = useTranslations();
  const isEmpty = data.length === 0;

  return (
    <>
      {isEmpty ? (
        <Empty
          className="h-90 w-full max-sm:h-60"
          description={t("no_article_found")}
          icon={
            <FileTextIcon
              className="text-black/30"
              height={24}
              role="img"
              width={24}
            />
          }
        />
      ) : (
        <>
          <ArticleList data={data} />
          <ArticleSlide data={data} />
        </>
      )}
    </>
  );
}

export function ArticleSkeleton() {
  return (
    <SectionWithLabel
      className="w-7xl pt-25 max-sm:w-full max-sm:px-5"
      label={
        <div
          className={cn(
            "mb-7.5 flex w-full items-end justify-between",
            "max-sm:mb-5",
          )}
        >
          <h3 className="text-title-2 max-sm:text-title-4">
            <b>Article</b>
          </h3>
        </div>
      }
    >
      <div className="flex gap-10 max-sm:hidden">
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
      </div>
      <div className="hidden max-sm:block">
        <ArticleCardSkeleton isMobile />
      </div>
    </SectionWithLabel>
  );
}

interface ArticleCardSkeletonProps {
  isMobile?: boolean;
}

function ArticleCardSkeleton({ isMobile }: ArticleCardSkeletonProps) {
  return (
    <div
      className={cn(
        "h-125 w-156.25 flex flex-col gap-4",
        "max-sm:h-100.75 max-sm:w-full",
        isMobile && "h-100.75 w-full",
      )}
    >
      <Skeleton
        className={cn("h-115 w-full", "max-sm:h-80", isMobile && "h-80")}
      />
      <Skeleton className={cn("h-5.5 w-[320px]", "max-sm:h-5 max-sm:w-60")} />
      <Skeleton className={cn("w-105 h-4", "max-sm:w-65 max-sm:h-3.5")} />
      <div className="flex gap-3">
        <Skeleton className="w-30 h-3.5" />
      </div>
    </div>
  );
}
