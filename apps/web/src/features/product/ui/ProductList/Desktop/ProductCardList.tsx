"use client";

import { memo } from "react";

import { SearchIcon } from "lucide-react";

import { cn } from "@shared/lib/style";
import type { GetProductListReq } from "@shared/services/product";
import { Empty } from "@shared/ui/empty";

import { Link } from "@/i18n/navigation";

import { ProductCard } from "@entities/product";

import { useProductListLogic } from "../../../model/useProductListLogic";
import { ProductCardSkeleton } from "../../ProductCardSkeleton";

interface ProductCardListProps {
  filter: Omit<GetProductListReq, "languageCode" | "count" | "page">;
}

const DESKTOP_PAGE_SIZE = 15;

const ProductCardList = memo(function ProductCardList({
  filter,
}: ProductCardListProps) {
  const { data, isEmpty, isFetchingNextPage, isLoading, loadMoreRef, t } =
    useProductListLogic(filter);

  return (
    <div
      aria-busy={isLoading}
      className={cn("flex w-full flex-wrap gap-x-5 gap-y-10", "min-h-171.75")}
      role="status"
    >
      {isLoading ? (
        Array.from({ length: DESKTOP_PAGE_SIZE }).map((_, i) => (
          <ProductCardSkeleton
            className="w-49 h-fit"
            imageClassName="h-49"
            key={`desktop-product-skeleton-${i + 1}`}
          />
        ))
      ) : isEmpty ? (
        <Empty
          className="h-171.75 w-full"
          description={t("no_search_result")}
          icon={<SearchIcon className="text-black/30" height={24} width={24} />}
        />
      ) : (
        <>
          {data?.map((product, index) => (
            <Link
              className="w-49 h-fit"
              href={`/product/${product.id}`}
              key={product.id}
            >
              <ProductCard
                className="max-sm:flex-1"
                data={product}
                imageClassName="w-49 h-49"
                preload={index < 5}
              />
            </Link>
          ))}
          {isFetchingNextPage &&
            Array.from({ length: 5 }).map((_, i) => (
              <ProductCardSkeleton
                className="w-49 h-fit"
                imageClassName="h-49"
                key={`desktop-fetching-next-${i + 1}`}
              />
            ))}
          <div className="h-px w-full" ref={loadMoreRef} />
        </>
      )}
    </div>
  );
});

export default ProductCardList;
