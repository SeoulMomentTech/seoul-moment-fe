"use client";

import { use } from "react";

import { PackageSearchIcon } from "lucide-react";

import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";
import type { getProductList, ProductItem } from "@shared/services/product";
import { Empty } from "@shared/ui/empty";
import { SectionWithLabel } from "@shared/ui/section-with-label";

import { Link } from "@/i18n/navigation";

import { ProductCard } from "@entities/product";
import { Button } from "@seoul-moment/ui";

interface NowOnSaleProps {
  promise: ReturnType<typeof getProductList>;
}

export function NowOnSale({ promise }: NowOnSaleProps) {
  const res = use(promise);

  return (
    <SectionWithLabel
      className={cn("w-7xl pt-25", "max-sm:pt-22.5 max-sm:w-full")}
      label={
        <div
          className={cn(
            "mb-7.5 flex w-full items-end justify-between",
            "max-sm:mb-5 max-sm:px-5",
          )}
        >
          <h3 className="text-title-2 max-sm:text-title-4">
            <b>Now On Sale</b>
          </h3>
        </div>
      }
    >
      <NowOnSaleContents data={res.data.list} />
    </SectionWithLabel>
  );
}

interface NowOnSaleContentsProps {
  data: ProductItem[];
}

export function NowOnSaleContents({ data }: NowOnSaleContentsProps) {
  const t = useTranslations();
  const isEmpty = data.length === 0;

  if (isEmpty) {
    return (
      <Empty
        className="h-90 w-full max-sm:h-60"
        description={t("no_product_found")}
        icon={
          <PackageSearchIcon
            className="text-black/30"
            height={24}
            role="img"
            width={24}
          />
        }
      />
    );
  }

  return (
    <div
      className={cn(
        "gap-15 flex flex-col items-center",
        "max-sm:gap-10 max-sm:px-5",
      )}
    >
      <div
        className={cn(
          "gap-x-5.5 grid w-full grid-cols-6 gap-y-10",
          "max-sm:scrollbar-hide max-sm:grid-cols-2 max-sm:gap-5 max-sm:overflow-x-auto",
        )}
      >
        {data.map((product) => (
          <Link
            className="flex-none"
            href={`/product/${product.id}`}
            key={product.id}
          >
            <ProductCard
              data={product}
              hideExtraInfo
              imageClassName="w-full h-48.75 max-sm:w-full max-sm:h-37.5"
            />
          </Link>
        ))}
      </div>
      <Link className="max-sm:w-full" href="/product">
        <Button
          className={cn(
            "text-body-2 w-29 h-12 border-black/20 font-semibold",
            "max-sm:w-full",
          )}
          variant="outline"
        >
          {t("more")}
        </Button>
      </Link>
    </div>
  );
}
