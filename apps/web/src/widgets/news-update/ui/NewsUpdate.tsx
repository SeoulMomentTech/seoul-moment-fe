import { cn } from "@shared/lib/style";
import type { News } from "@shared/services/news";

import { Link } from "@/i18n/navigation";

import { NewsCard } from "@entities/news";

interface NewsUpdateProps {
  news: News[];
}

export function NewsUpdate({ news }: NewsUpdateProps) {
  return (
    <div className={cn("gap-7.5 flex flex-1 flex-col", "max-sm:px-5")}>
      <h2 className="text-title-2 max-sm:text-title-4 font-bold">
        News Update
      </h2>
      <div
        className={cn(
          "h-ful h-107 flex w-full flex-1 flex-col gap-5 overflow-auto overscroll-contain",
          "scrollbar-small scrollbar-color-transparent",
        )}
      >
        {news.map((item) => (
          <Link href={`/news/${item.id}`} key={item.id}>
            <NewsCard
              category={item.newsCategoryName}
              imageUrl={item.homeImage}
              title={item.title}
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
