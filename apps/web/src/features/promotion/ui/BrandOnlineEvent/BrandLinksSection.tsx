import Image from "next/image";
import { useTranslations } from "next-intl";

import type { GetBrandPromotionBrandDetailResponse } from "@shared/services/brandPromotion";

import { Link } from "@/i18n/navigation";

import { VStack, cn, Flex } from "@seoul-moment/ui";

interface BrandLinksSectionProps {
  colorCode: string;
  brand: GetBrandPromotionBrandDetailResponse;
  logoImage: string;
}

export function BrandLinksSection({
  brand,
  logoImage,
}: BrandLinksSectionProps) {
  const t = useTranslations();

  return (
    <VStack
      align="center"
      className="py-18.5 w-full max-sm:px-5 max-sm:py-20"
      gap={50}
      style={{
        backgroundColor: brand.colorCode,
      }}
    >
      <div className="h-25 w-103.25 max-sm:h-17 relative max-sm:w-[288px]">
        <Image
          alt="Brand Logo"
          className="object-contain"
          fill
          sizes="(max-width: 640px) 288px, 413px"
          src={logoImage}
        />
      </div>
      <Flex
        className="max-w-103.25 w-full max-sm:max-w-full"
        gap={10}
        justify="center"
      >
        <Link
          className={cn(
            "w-31 flex items-center justify-center rounded-sm border font-semibold",
            "h-13 border-black/20 bg-white px-5 py-4 text-black hover:bg-neutral-50",
            "max-sm:w-38.75",
          )}
          href={`/brand/${brand.id}`}
        >
          {t("promotion_brand")}
        </Link>
        <Link
          className={cn(
            "w-31 flex items-center justify-center rounded-sm border font-semibold",
            "h-13 border-black/20 bg-white px-5 py-4 text-black hover:bg-neutral-50",
            "max-sm:w-38.75",
          )}
          href={`/product?brandId=${brand.id}`}
        >
          {t("shop")}
        </Link>
      </Flex>
    </VStack>
  );
}
