"use client";

import { use } from "react";

import Image from "next/image";

import { BRAND_IN_ARTICLE_AD_SLOT } from "@shared/constants/ads";
import { cn } from "@shared/lib/style";
import type { BrandDetailInfo } from "@shared/services/brand";
import { AdSense } from "@shared/ui/adsense";
import { HtmlContent } from "@shared/ui/html-content";
import { ResponsiveBanner } from "@shared/ui/responsive-banner";

import type { CommonRes } from "@shared/services";
import { BrandProducts } from "@widgets/brand-products";

interface BrandDetailPageProps {
  promise: Promise<CommonRes<BrandDetailInfo>>;
}

export default function BrandDetailPage({ promise }: BrandDetailPageProps) {
  const { data } = use(promise);

  const { bannerList = [], mobileBannerList = [], section = [] } = data;

  const [mainBanner, subBanner] = bannerList;
  const [mobileMainBanner, mobileSubBanner] = mobileBannerList;
  const [first, second, third, fourth, fifth] = section;

  return (
    <div className="**:leading-loose!">
      <ResponsiveBanner
        containerClassName={cn(
          "mx-auto h-214 w-7xl pt-14 max-sm:h-114",
          "max-sm:w-full",
        )}
        desktop={{
          className: "max-sm:hidden",
          height: 600,
          src: mainBanner,
          width: 1300,
        }}
        mobile={{
          className: "hidden max-sm:block",
          height: 600,
          src: mobileMainBanner,
          width: 700,
        }}
      />

      <article
        className={cn("w-7xl pt-25 mx-auto", "max-sm:pt-22.5 max-sm:w-full")}
      >
        <div
          className={cn(
            "pb-25 flex gap-32",
            "max-sm:pb-22.5 max-sm:flex-col max-sm:gap-10",
          )}
        >
          <div
            className={cn(
              "min-w-130.5 flex flex-col gap-5 font-semibold",
              "max-sm:min-w-full max-sm:px-5",
            )}
          >
            <h2 className="max-sm:text-title-4 text-[40px]">{data?.name}</h2>
            <HtmlContent className="text-title-4" html={data.description} />
          </div>
          <div
            className={cn(
              "gap-15 flex flex-col",
              "max-sm:flex-col-reverse max-sm:gap-10 max-sm:px-5",
            )}
          >
            <div className={cn("flex flex-col gap-5")}>
              <HtmlContent
                as="h4"
                className={cn(
                  "text-title-4 bo font-semibold",
                  "max-sm:text-body-2",
                )}
                html={first?.title}
              />
              <HtmlContent html={first?.content} />
            </div>
            <div className={cn("flex gap-5", "max-sm:flex-col max-sm:gap-10")}>
              {first?.imageList?.map((image, idx) => (
                <div
                  className={cn(
                    "flex max-sm:justify-start",
                    idx === 1 && "max-sm:justify-end",
                  )}
                  key={`${image}-${idx + 1}`}
                >
                  <Image
                    alt={`${data.name} - ${idx + 1}`}
                    className={cn(
                      "h-125 w-76.25 bg-transparent",
                      "max-sm:h-80 max-sm:w-52",
                      "object-cover",
                    )}
                    height={500}
                    src={image}
                    width={305}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div
          className={cn(
            "gap-16.25 pb-35 flex",
            "max-sm:pb-22.5 max-sm:flex-col max-sm:gap-10 max-sm:px-5",
          )}
        >
          {second?.imageList?.[0] && (
            <div
              className={cn(
                "h-160 min-w-146.25 bg-transparent",
                "max-sm:h-100 max-sm:min-w-full",
              )}
            >
              <Image
                alt={data.name}
                className="h-full object-cover"
                height={600}
                src={second.imageList[0]}
                width={900}
              />
            </div>
          )}
          <div className="flex flex-col justify-end gap-5">
            <HtmlContent
              as="h4"
              className={cn("text-title-4 font-semibold", "max-sm:text-body-2")}
              html={second?.title}
            />
            <HtmlContent html={second?.content} />
          </div>
        </div>
      </article>

      <AdSense
        className="mb-25 max-sm:mb-22.5 max-sm:px-5"
        format="in-article"
        slot={BRAND_IN_ARTICLE_AD_SLOT}
      />

      <ResponsiveBanner
        containerClassName={cn(
          "mx-auto h-200 min-h-200 w-7xl",
          "max-sm:h-60 max-sm:min-h-60 max-sm:w-full",
        )}
        desktop={{
          className: "max-sm:hidden",
          height: 800,
          src: subBanner,
          width: 1300,
        }}
        mobile={{
          className: "hidden max-sm:block",
          height: 300,
          src: mobileSubBanner,
          width: 700,
        }}
      />

      <article
        className={cn(
          "w-7xl gap-15 pb-25 pt-35 mx-auto flex flex-col",
          "max-sm:pb-12.5 max-sm:pt-22.5 max-sm:w-full max-sm:gap-10 max-sm:px-5",
        )}
      >
        <HtmlContent
          as="h4"
          className={cn(
            "text-title-3 text-center font-semibold",
            "max-sm:text-title-4",
          )}
          html={third?.title}
        />
        {third?.imageList && (
          <div className="flex items-center justify-center">
            <figure
              className={cn("h-150 w-211.5", "max-sm:h-61 max-sm:w-full")}
            >
              <Image
                alt={data.name}
                className="h-full object-cover"
                height={600}
                src={third.imageList[0]}
                width={900}
              />
            </figure>
          </div>
        )}
        <HtmlContent className="text-center" html={third?.content} />
      </article>
      {fourth && (
        <article
          className={cn("w-7xl mx-auto", "max-sm:pt-22.5 max-sm:w-full")}
        >
          <div
            className={cn(
              "gap-16.25 pb-35 flex",
              "max-sm:pb-22.5 max-sm:flex-col max-sm:gap-10 max-sm:px-5",
            )}
          >
            <div className="flex flex-col justify-center gap-5">
              <HtmlContent
                as="h4"
                className={cn(
                  "text-body-1 font-semibold",
                  "max-sm:text-body-2",
                )}
                html={fourth?.title}
              />
              <HtmlContent html={fourth?.content} />
            </div>
            {fourth?.imageList?.[0] && (
              <div
                className={cn(
                  "h-160 min-w-146.25 bg-transparent",
                  "max-sm:h-100 max-sm:min-w-full",
                )}
              >
                <Image
                  alt={data.name}
                  className="h-full object-cover"
                  height={600}
                  src={fourth.imageList[0]}
                  width={900}
                />
              </div>
            )}
          </div>
        </article>
      )}
      {fifth && (
        <article
          className={cn(
            "w-7xl gap-15 pb-25 mx-auto flex flex-col",
            "max-sm:pb-12.5 max-sm:pt-22.5 max-sm:w-full max-sm:gap-10 max-sm:px-5",
          )}
        >
          <HtmlContent
            as="h4"
            className={cn("text-title-3 font-semibold", "max-sm:text-title-4")}
            html={fifth?.title}
          />
          {fifth?.imageList && (
            <div className="flex items-center justify-center">
              <figure
                className={cn("h-150 w-211.5", "max-sm:h-61 max-sm:w-full")}
              >
                <Image
                  alt={data.name}
                  className="h-full object-cover"
                  height={600}
                  src={fifth.imageList[0]}
                  width={900}
                />
              </figure>
            </div>
          )}
          <HtmlContent className="text-center" html={fifth?.content} />
        </article>
      )}
      <BrandProducts id={data.id} />
    </div>
  );
}
