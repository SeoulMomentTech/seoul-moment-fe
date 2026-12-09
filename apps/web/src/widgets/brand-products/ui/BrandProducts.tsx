"use client";

import { PackageSearchIcon } from "lucide-react";

import { useTranslations } from "next-intl";

import { useAppQuery, useLanguage } from "@shared/lib/hooks";
import { getProductList } from "@shared/services/product";
import { Empty } from "@shared/ui/empty";
import { SectionWithLabel } from "@shared/ui/section-with-label";

import { Link } from "@/i18n/navigation";

import { BrandProductCard } from "@entities/brand";

interface BrandProductsProps {
  id: number;
}

export default function BrandProducts({ id }: BrandProductsProps) {
  const t = useTranslations();
  const languageCode = useLanguage();
  const { data: products = [], isPending } = useAppQuery({
    queryKey: ["brand-products", id],
    queryFn: () =>
      getProductList({ brandId: id, page: 1, count: 4, languageCode }),
    select: (res) => res.data.list,
  });

  if (isPending) return null;

  const shouldShowEmpty = products.length === 0;

  return (
    <SectionWithLabel
      className="w-7xl py-25 max-sm:py-12.5 mx-auto max-sm:w-full max-sm:px-5"
      label={
        <div className="mb-7.5 flex w-full items-end justify-between max-sm:mb-5">
          <h3 className="text-title-2 max-sm:text-title-4">
            <b>Brand Products</b>
          </h3>
        </div>
      }
    >
      {shouldShowEmpty ? (
        <Empty
          className="h-90 w-full max-sm:h-60"
          description={t("no_product_found")}
          icon={
            <PackageSearchIcon
              className="text-black/30"
              height={24}
              width={24}
            />
          }
        />
      ) : (
        <div className="max-sm:scrollbar-hide flex gap-5 max-sm:gap-4 max-sm:overflow-x-auto max-sm:overflow-y-hidden">
          {products.map((product) => (
            <Link href={`/product/${product.id}`} key={product.id}>
              <BrandProductCard {...product} />
            </Link>
          ))}
        </div>
      )}
    </SectionWithLabel>
  );
}
