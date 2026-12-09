"use client";

import { useRef } from "react";

import LifeStyleCard from "@entities/article/ui/StyleCard";
import { useIntersectionObserver, useLanguage } from "@shared/lib/hooks";
import { cn } from "@shared/lib/style";

import { Link } from "@/i18n/navigation";

import { useInfiniteNewsByCategory } from "@features/news";

interface LifeStyleListProps {
  className?: string;
}

export default function LifeStyleList({ className }: LifeStyleListProps) {
  const languageCode = useLanguage();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteNewsByCategory({ languageCode });

  useIntersectionObserver({
    target: loadMoreRef,
    enabled: hasNextPage,
    rootMargin: "200px",
    onIntersect: () => {
      if (!isFetchingNextPage) {
        fetchNextPage();
      }
    },
  });

  const items = data ?? [];

  return (
    <>
      <div
        className={cn(
          "gap-y-12.5 grid gap-x-10",
          "max-sm:gap-7.5 max-sm:flex max-sm:flex-col",
          className,
        )}
        style={{
          gridTemplateColumns: `repeat(4,1fr)`,
        }}
      >
        {items.map((item) => (
          <Link
            className="block h-full"
            href={`/news/${item.id}`}
            key={`lifestyle-${item.id}`}
          >
            <LifeStyleCard
              author={item.writer}
              category={item.newsCategoryName}
              date={item.createDate}
              imageUrl={item.homeImage}
              subTitle={item.content}
              title={item.title}
            />
          </Link>
        ))}
      </div>
      <div aria-hidden className="h-px w-full" ref={loadMoreRef} />
    </>
  );
}
