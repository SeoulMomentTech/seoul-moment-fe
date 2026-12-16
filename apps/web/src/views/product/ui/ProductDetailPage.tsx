"use client";

import { useState } from "react";

import { StarIcon } from "lucide-react";

import { useTranslations } from "next-intl";

import { PRODUCT_DISPLAY_AD_SLOT } from "@shared/constants/ads";
import { useAppQuery, useLanguage } from "@shared/lib/hooks";
import { useUserAuthStore } from "@shared/lib/hooks/useUserAuthStore";
import { cn } from "@shared/lib/style";
import { setComma, toNTCurrency } from "@shared/lib/utils";
import {
  getProductDetail,
  type GetProductDetailRes,
} from "@shared/services/product";
import { AdSense } from "@shared/ui/adsense";
import { LikeCount } from "@shared/ui/like-count";
import { AvatarBadge } from "@widgets/avatar-badge/ui/AvatarBadge";

import { Link } from "@/i18n/navigation";

import {
  formatOptionAxisValues,
  isProductSoldOut,
  listProductOptionAxes,
  useProductLikeToggle,
  useTrackRecentProduct,
} from "@entities/product";
import { useShippingPolicyQuery } from "@entities/shipping";
import { AddToCart } from "@features/cart";
import { BrandProductList, ProductExternalGroup } from "@features/product";
import { Button } from "@seoul-moment/ui";
import type { CommonRes } from "@shared/services";
import { ProductDetailImage } from "@widgets/product-detail-image";
import { ProductGallery } from "@widgets/product-gallery";

import { getShippingFeeLines } from "../lib/shippingFeeLines";

interface ProductDetailPageProps {
  id: number;
  initialData: CommonRes<GetProductDetailRes>;
}

export default function ProductDetailPage({
  id,
  initialData,
}: ProductDetailPageProps) {
  const languageCode = useLanguage();
  const { isAuthenticated } = useUserAuthStore();
  const { data } = useAppQuery({
    queryKey: ["product-detail", id, languageCode],
    queryFn: () => getProductDetail({ id, languageCode }),
    select: (res) => res.data,
    initialData,
    // SSR fetch는 accessToken 없이 호출되어 isLiked가 false다.
    // stale 마킹 + 인증된 경우에만 재조회해 개인화 값(isLiked)을 정확히 채운다.
    initialDataUpdatedAt: 0,
    enabled: !!id && isAuthenticated,
    throwOnError: true,
  });

  const t = useTranslations();
  const [showMore, setShowMore] = useState(false);

  const { liked, count, handleToggleLike } = useProductLikeToggle({
    productId: id,
    isLiked: data?.isLiked ?? false,
    likeCount: data?.like ?? 0,
  });

  useTrackRecentProduct({ productId: id });

  const { data: shippingPolicy } = useShippingPolicyQuery();

  const optionAxes = listProductOptionAxes(data?.option);

  const handleToggleShowMore = (showMore: boolean) => {
    setShowMore(showMore);
  };

  const shippingFeeLines =
    shippingPolicy &&
    getShippingFeeLines({
      policy: shippingPolicy,
      isOverseas: data?.dispatch?.isOverseas ?? false,
      t,
    });

  if (!data) return null;

  const isSoldOut = isProductSoldOut(data.variants);
  // 출고 정보 입력 전 상품은 dispatch 가 없어 예전 문구로 대신한다. label 은 서버가 번역까지 끝낸 문구다.
  const dispatchText =
    data.dispatch?.label ||
    (data.shippingInfo > 0 && t("within_days", { n: data.shippingInfo }));

  return (
    <div
      className={cn(
        "pb-25 pt-26.5 px-5",
        "max-sm:px-0 max-sm:pb-0 max-sm:pt-14",
      )}
    >
      <section className={cn("w-300 mx-auto", "max-sm:w-full")}>
        <div
          className={cn(
            "pb-12.5 flex gap-20 border-b border-b-black/10",
            "max-sm:gap-7.5 max-sm:flex-col max-sm:border-b-transparent max-sm:pb-0",
          )}
        >
          <ProductGallery images={data.subImage} productName={data.name} />
          <div className="w-full max-sm:px-5">
            <h2
              className={cn(
                "text-title-4 mb-5 font-bold",
                "max-sm:text-body-2",
              )}
            >
              {data.name}
              {/* 담기 영역까지 내려가야 알 수 있으면 늦다. 이름 옆에서 바로 보인다. */}
              {isSoldOut && (
                <span className="text-body-4 rounded-xs ml-2 bg-black/70 px-2 py-1 align-middle font-semibold text-white">
                  {t("sold_out")}
                </span>
              )}
            </h2>
            <div className="flex items-center justify-between py-2.5">
              <Link href={`/product?brandId=${data.brand.id}`}>
                <AvatarBadge
                  avatarUrl={data.brand.profileImg}
                  name={data.brand.name}
                />
              </Link>
              <LikeCount
                active={liked}
                count={count}
                countClassName="max-sm:hidden"
                iconSize={20}
                onClick={handleToggleLike}
              />
            </div>
            <div
              className={cn(
                "gap-7.5 flex flex-col border-b border-b-black/10 pb-5 pt-2.5",
                "max-sm:gap-5",
              )}
            >
              <div className="flex gap-1">
                <div className="flex items-center">
                  <StarIcon
                    className="text-transparent"
                    fill="var(--color-brand)"
                    height={16}
                    strokeWidth={1}
                    width={16}
                  />
                  <span className="text-body-3 max-sm:text-body-4">
                    ({data.reviewAverage})
                  </span>
                </div>
                <span className="text-body-3 max-sm:text-body-4">
                  {t("review")} {setComma(data.review)}
                </span>
              </div>
              {/** 가격 영역*/}
              <div className="flex flex-col gap-5">
                {data.price > 0 && (
                  <div className={cn("text-body-3 flex", "text-body-4")}>
                    <span className="min-w-30">{t("price")}</span>
                    <span
                      className={cn(
                        "text-black",
                        data.discountPrice > 0 && "text-black/40 line-through",
                      )}
                    >
                      {toNTCurrency(data.price)}
                    </span>
                  </div>
                )}
                {data.discountPrice > 0 && (
                  <div className="flex items-center">
                    <span
                      className={cn(
                        "text-body-3 min-w-30",
                        "max-sm:text-body-4",
                      )}
                    >
                      {t("sale_price")}
                    </span>
                    <span
                      className={cn(
                        "text-body-1 font-semibold",
                        "max-sm:text-body-2",
                      )}
                    >
                      {toNTCurrency(data.discountPrice)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            {/** 원산지, 배송 정보 */}
            <div
              className={cn(
                "pb-12.5 flex flex-col gap-5 pt-5",
                "max-sm:gap-4 max-sm:pb-4",
              )}
            >
              {data.origin && (
                <div className={cn("text-body-3 flex", "text-body-4")}>
                  <span className="min-w-32.5">{t("place_of_origin")}</span>
                  <span>{data.origin}</span>
                </div>
              )}
              {dispatchText && (
                <div className={cn("text-body-3 flex", "text-body-4")}>
                  <span className="min-w-32.5">
                    {t("shipping_information")}
                  </span>
                  <span>{dispatchText}</span>
                </div>
              )}
              {shippingFeeLines && (
                <div className={cn("text-body-3 flex", "text-body-4")}>
                  <span className="min-w-32.5">{t("shipping_fee")}</span>
                  <div className="flex flex-col gap-1">
                    {shippingFeeLines.map(({ label, text }) => (
                      <div className="flex gap-3" key={label ?? text}>
                        {label && (
                          <span className="min-w-24 text-black/60">
                            {label}
                          </span>
                        )}
                        <span>{text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {/* 옵션 축 - 상품이 실제로 가진 축만 OPTION_AXIS_ORDER 순서로 노출한다.
                  의류는 색상/사이즈, 화장품은 용량/텍스처가 온다. */}
              {optionAxes.map((axis) => (
                <div
                  className={cn("text-body-3 flex", "text-body-4")}
                  key={axis.type}
                >
                  <span className="min-w-32.5">{t(axis.labelKey)}</span>
                  <span>{formatOptionAxisValues(axis.values)}</span>
                </div>
              ))}
            </div>
            <AddToCart
              likeSlot={
                <LikeCount
                  active={liked}
                  className="size-12 shrink-0 justify-center rounded-sm border border-black/20"
                  iconSize={24}
                  onClick={handleToggleLike}
                />
              }
              product={data}
            />
            <ProductExternalGroup className="mt-5" items={data.external} />
          </div>
        </div>
        <BrandProductList data={data.relate} />
        <AdSense
          className="my-15 max-sm:my-10 max-sm:px-5"
          format="display"
          slot={PRODUCT_DISPLAY_AD_SLOT}
        />
        <ProductDetailImage imageSrc={data.detailImg} showMore={showMore}>
          <div
            className={cn(
              "flex items-center justify-center",
              "absolute bottom-0 left-0 w-full py-5",
            )}
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, var(--color-brand-foreground) 100%)",
            }}
          >
            <Button
              className={cn(
                "border-black/20 bg-transparent",
                "text-body-2 max-sm:mx-5 max-sm:w-full",
                showMore && "hidden",
              )}
              onClick={() => handleToggleShowMore(!showMore)}
              size="lg"
              variant="outline"
            >
              {t("view_product_details")}
            </Button>
          </div>
        </ProductDetailImage>
      </section>
    </div>
  );
}
