"use client";

import StyleCard from "@entities/article/ui/StyleCard";
import type { News } from "@shared/services/news";
import CardSlider from "@shared/ui/card-slider";

import { Link } from "@/i18n/navigation";

import "./hot-keyword-slide.css";
import { cn } from "@seoul-moment/ui";

interface HotKeywordListProps {
  className?: string;
  items: News[];
}

export default function HotKeywordList({
  className,
  items,
}: HotKeywordListProps) {
  return (
    <CardSlider
      breakpoints={{
        640: {
          slidesPerView: 3,
          spaceBetween: 30,
        },
      }}
      buttonClassName={cn(items.length < 4 && "hidden")}
      className={className}
      getKey={(item) => `hot-${item.id}`}
      items={items}
      renderItem={(item) => (
        <Link className="block h-full" href={`/news/${item.id}`}>
          <StyleCard
            author={item.writer}
            category={item.newsCategoryName}
            className="h-104.5 max-sm:h-80.75"
            date={item.createDate}
            imageClassName="h-74.25 max-sm:h-52"
            imageUrl={item.homeImage}
            subTitle={item.content}
            textColor="white"
            title={item.title}
          />
        </Link>
      )}
      slideClassName="max-sm:first:pl-5"
      swiperClassName="hot-keyword-swiper"
    />
  );
}
