"use client";

import { use } from "react";

import { FeaturedMainNewsCard } from "@entities/news/ui";
import { cn } from "@shared/lib/style";
import type { getNewsDashboard } from "@shared/services/news";
import { SectionWithLabel } from "@shared/ui/section-with-label";
import LifeStyleList from "@widgets/lifestyle-list/ui/LifeStyleList";

import { Link } from "@/i18n/navigation";

import { EditorPickSlide } from "@widgets/editor-pick";
import { HotKeywordList } from "@widgets/hot-list";
import { NewsUpdate } from "@widgets/news-update";

interface NewsPageContentProps {
  promise: ReturnType<typeof getNewsDashboard>;
}

export function NewsPageContent({ promise }: NewsPageContentProps) {
  const { data } = use(promise);
  const { recentList, editorPickList, hashtag } = data;
  const [featured, ...newsList] = recentList;

  return (
    <section>
      <section
        className={cn(
          "mb-25 mt-26.5 h-120 w-7xl mx-auto flex gap-10",
          "max-sm:gap-12.5 max-sm:h-auto max-sm:w-full max-sm:flex-col",
          "max-sm:mt-14",
        )}
      >
        {featured && (
          <Link href={`/news/${featured.id}`}>
            <FeaturedMainNewsCard
              author={featured.writer}
              category={featured.newsCategoryName}
              className={cn("h-120 w-184.5", "max-sm:h-150 max-sm:w-full")}
              date={featured.createDate}
              imageUrl={featured.homeImage}
              subTitle={featured.content}
              title={featured.title}
            />
          </Link>
        )}
        <NewsUpdate news={newsList} />
      </section>
      {editorPickList.length > 0 && (
        <SectionWithLabel
          className={cn(
            "mb-25.75 w-7xl mx-auto",
            "max-sm:mb-22.5 max-sm:w-full",
          )}
          label={
            <h2 className="text-title-2 max-sm:text-title-4 mb-7.5 font-bold max-sm:mb-5 max-sm:px-5">
              Editor’s Pick
            </h2>
          }
        >
          <EditorPickSlide items={editorPickList} />
        </SectionWithLabel>
      )}
      {hashtag.list.length > 0 && (
        <section
          className={cn(
            "mb-25 h-154.5 min-w-7xl py-25 mx-auto w-full bg-black",
            "max-sm:mb-12.5 max-sm:h-127.75 max-sm:min-w-full max-sm:max-w-none max-sm:flex-col",
            "max-sm:py-12.5",
          )}
        >
          <div
            className={cn(
              "w-7xl gap-32.5 mx-auto flex",
              "max-sm:w-full max-sm:flex-col max-sm:gap-10",
            )}
          >
            <div
              className={cn(
                "gap-7.5 flex flex-col text-white",
                "max-sm:gap-2.5 max-sm:px-5",
              )}
            >
              <span className="max-sm:text-body-3">Hot Keyword</span>
              <h3 className="text-title-2 max-sm:text-title-3 font-bold">
                #{hashtag.name}
              </h3>
            </div>
            <div
              className={cn("h-104.5 w-237.75", "max-sm:h-auto max-sm:w-full")}
            >
              <HotKeywordList items={hashtag.list} />
            </div>
          </div>
        </section>
      )}
      <SectionWithLabel
        className={cn("mb-25 w-7xl mx-auto", "max-sm:w-full max-sm:px-5")}
        label={
          <h2 className="text-title-2 max-sm:text-title-4 mb-7.5 font-bold max-sm:mb-5">
            Lifestyle
          </h2>
        }
      >
        <LifeStyleList />
      </SectionWithLabel>
    </section>
  );
}
