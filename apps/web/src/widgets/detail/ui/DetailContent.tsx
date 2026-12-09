import { DEFAULT_IMAGE_SRC } from "@shared/constants/image";
import type { ArticleSection } from "@shared/services/article";
import type { NewsSection } from "@shared/services/news";
import { AdSense } from "@shared/ui/adsense";
import { BaseImage } from "@shared/ui/base-image";

import { HtmlContent } from "@/shared/ui/html-content";

import { cn } from "@seoul-moment/ui";

export interface DetailContentProps {
  data: NewsSection[] | ArticleSection[];
  /**
   * 첫 섹션(히어로 이미지) 뒤에 넣을 인아티클 광고 슬롯 ID.
   * 미전달(undefined) 시 광고를 렌더하지 않는다. 뉴스 상세에서만 전달한다.
   */
  inArticleAdSlot?: string;
}

const styleMap = {
  section: "mx-auto w-7xl max-sm:w-full pt-25 max-sm:pt-12.5 text-center",
};

export function DetailContent({ data, inArticleAdSlot }: DetailContentProps) {
  const sections = data ?? [];
  const [first, second, third, fourth] = sections;

  if (!first) {
    return null;
  }

  return (
    <section className={styleMap.section}>
      <div>
        <h3
          className={cn(
            "mb-7.5 text-center text-[40px] font-semibold",
            "max-sm:text-title-4 max-sm:px-5",
          )}
        >
          {first?.title}
        </h3>
        <h4
          className={cn(
            "mb-10 text-[22px] font-semibold",
            "max-sm:text-body-2 max-sm:px-5",
          )}
        >
          {first?.subTitle}
        </h4>
        <HtmlContent
          className={cn(
            "leading-6! mb-15 text-black/80",
            "max-sm:px-5 max-sm:text-start",
          )}
          html={first?.content}
        />

        <div className="mb-25 h-160.5 max-sm:mb-22.5 max-sm:h-50">
          <BaseImage
            alt=""
            className="h-full w-full object-cover object-top"
            height={700}
            src={first?.imageList?.[0] ?? DEFAULT_IMAGE_SRC}
            width={1280}
          />
        </div>
      </div>
      {inArticleAdSlot !== undefined && (
        <AdSense
          className="mb-25 max-sm:mb-22.5 max-sm:px-5"
          format="in-article"
          slot={inArticleAdSlot}
        />
      )}
      <div
        className={cn(
          "mb-35 flex gap-32",
          "max-sm:mb-12.5 max-sm:flex-col-reverse max-sm:gap-10",
        )}
      >
        <figure
          className={cn(
            "h-170.25 w-130.75 relative",
            "max-sm:h-71 max-sm:w-66 max-sm:mx-5",
          )}
        >
          <BaseImage
            alt=""
            className="h-full w-full"
            fill
            sizes="(max-width:640px) 264px, 523px"
            src={second?.imageList?.[0] ?? DEFAULT_IMAGE_SRC}
          />
        </figure>
        <div className="w-157.5 text-start max-sm:w-full max-sm:px-5">
          <h3 className="text-title-3 max-sm:text-title-4 mb-15 max-sm:mb-7.5 font-semibold">
            {second?.title}
          </h3>
          <div className="gap-7.5 flex flex-col max-sm:gap-5">
            <p className="text-body-1 max-sm:text-body-2 font-semibold">
              {second?.subTitle}
            </p>
            <HtmlContent html={second?.content} />
          </div>
        </div>
      </div>
      <div
        className={cn(
          "mb-25 flex gap-32",
          "max-sm:mb-22.5 max-sm:flex-col-reverse max-sm:items-end max-sm:gap-10",
        )}
      >
        <div
          className={cn(
            "w-157.5 text-start max-sm:w-full max-sm:px-5",
            third?.imageList.length === 0 && "w-full text-center",
          )}
        >
          <h3 className="text-title-3 max-sm:text-title-4 mb-7.5 max-sm:mb-7.5 font-semibold">
            {third?.title}
          </h3>
          <div className="gap-7.5 flex flex-col max-sm:gap-5">
            <p className="text-body-1 max-sm:text-body-2 font-semibold">
              {third?.subTitle}
            </p>
            <HtmlContent html={third?.content} />
          </div>
        </div>
        {third?.imageList.length > 0 && (
          <figure
            className={cn(
              "h-170 w-135.25 relative",
              "max-sm:h-71 max-sm:w-66 max-sm:mx-5",
            )}
          >
            <BaseImage
              alt=""
              className="h-full object-cover"
              fill
              sizes="(max-width: 640px) 264px, 541px"
              src={third.imageList[0] ?? DEFAULT_IMAGE_SRC}
            />
          </figure>
        )}
      </div>
      <div
        className={cn(
          "mb-35 flex flex-col gap-10",
          "max-sm:mb-22.5 max-sm:gap-12.5",
          fourth?.imageList.length === 0 && "text-center",
        )}
      >
        {fourth?.imageList.length > 0 && (
          <figure className="h-120.5 max-sm:h-50">
            <BaseImage
              alt=""
              className="h-full w-full object-cover"
              height={500}
              src={fourth.imageList[0] ?? DEFAULT_IMAGE_SRC}
              width={1280}
            />
          </figure>
        )}
        <div className="space-y-7.5 max-sm:px-5">
          <h3
            className={cn("text-title-3 font-semibold", "max-sm:text-title-4")}
          >
            {fourth?.title}
          </h3>
          <div className="gap-7.5 flex flex-col max-sm:gap-5">
            <p
              className={cn("text-body-1 font-semibold", "max-sm:text-body-2")}
            >
              {fourth?.subTitle}
            </p>
            <HtmlContent html={fourth?.content} />
          </div>
        </div>
      </div>
    </section>
  );
}
