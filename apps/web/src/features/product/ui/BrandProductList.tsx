import { PackageOpen } from "lucide-react";

import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";
import type { ProductItem } from "@shared/services/product";
import { Empty } from "@shared/ui/empty";

import { Link } from "@/i18n/navigation";

import { ProductCard } from "@entities/product";

interface BrandProductListProps {
  data: ProductItem[];
}

export default function BrandProductList({ data }: BrandProductListProps) {
  const t = useTranslations();
  const isEmpty = !data || data.length === 0;

  return (
    <div className={cn("pb-19 pt-12.5 max-sm:px-5 max-sm:pb-10 max-sm:pt-10")}>
      <h3
        className={cn(
          "text-title-3 mb-7.5 font-semibold",
          "max-sm:text-body-1",
        )}
      >
        {t("more_from_this_brand")}
      </h3>
      {isEmpty ? (
        <Empty
          className="py-10"
          description={t("no_product_found")}
          icon={
            <PackageOpen className="text-black/20" height={24} width={24} />
          }
        />
      ) : (
        <div
          className={cn(
            "gap-7.5 flex w-full",
            "max-sm:gap-4 max-sm:overflow-auto",
          )}
        >
          {data.map((product) => (
            <Link
              className="max-w-54 max-sm:max-w-37.5 flex-1"
              href={`/product/${product.id}`}
              key={`related-product-${product.id}`}
            >
              <ProductCard
                data={product}
                hideExtraInfo
                imageClassName="w-full h-54 max-sm:w-37.5 max-sm:h-37.5"
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
