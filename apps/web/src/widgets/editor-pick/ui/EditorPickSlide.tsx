"use client";

import StyleCard from "@entities/article/ui/StyleCard";
import type { News } from "@shared/services/news";
import CardSlider from "@shared/ui/card-slider";

import { Link } from "@/i18n/navigation";

import "./editor-pick-slide.css";
import { cn } from "@seoul-moment/ui";

interface EditorPickSlideProps {
  items: News[];
}

export default function EditorPickSlide({ items }: EditorPickSlideProps) {
  return (
    <CardSlider
      breakpoints={{
        640: {
          slidesPerView: 4,
          spaceBetween: 40,
        },
      }}
      buttonClassName={cn(items.length < 5 && "hidden")}
      getKey={(item) => `pick-${item.id}`}
      items={items}
      renderItem={(item) => (
        <Link className="block h-full" href={`/news/${item.id}`}>
          <StyleCard
            author={item.writer}
            category={item.newsCategoryName}
            className="min-h-80.25 max-sm:h-64.25 h-auto"
            date={item.createDate}
            imageClassName="min-h-50 max-sm:h-35.5 max-sm:min-h-35.5"
            imageUrl={item.homeImage}
            subTitle={item.content}
            title={item.title}
          />
        </Link>
      )}
      slideClassName="max-sm:first:pl-5"
      swiperClassName="editor-pick-swiper"
    />
  );
}
