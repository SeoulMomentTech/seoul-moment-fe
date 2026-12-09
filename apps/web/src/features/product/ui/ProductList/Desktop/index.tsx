"use client";

import { lazy } from "react";

import { useOpen } from "@shared/lib/hooks";
import { cn } from "@shared/lib/style";
import type { GetProductListReq } from "@shared/services/product";

import { Flex, SearchBar, Tabs, TabsList, TabsTrigger } from "@seoul-moment/ui";

import BrandFilterSidebar from "./BrandFilterSidebar";
import ProductGridSection from "./ProductGridSection";
import useCategories from "../../../model/useCategories";
import type { FilterKey } from "../../../model/useProductFilter";
import useProductSearch from "../../../model/useProductSearch";

const ProductFilterModal = lazy(() => import("../../ProductFilterModal"));

interface DesktopProps {
  filter: Omit<GetProductListReq, "languageCode" | "count" | "page">;
  handleUpdateFilter(
    newFilter: Record<string, string | number | undefined | null>,
  ): () => void;
  handleResetFilter(ignoreKeys?: FilterKey[]): void;
}

export default function DeskTop({
  filter,
  handleUpdateFilter,
  handleResetFilter,
}: DesktopProps) {
  const { isOpen, update } = useOpen();
  const { data: categories } = useCategories();
  const { handleSearch } = useProductSearch();

  return (
    <>
      <div className={cn("pb-25 flex flex-col gap-10", "max-sm:hidden")}>
        <Flex
          className={cn(
            "border-b border-black/10 max-sm:border-t max-sm:pl-5",
            "max-sm:hidden",
          )}
          justify="space-between"
        >
          <Tabs
            defaultValue="all"
            value={filter.categoryId?.toString() ?? "all"}
          >
            <TabsList className="h-12.5 gap-7.5 flex items-center max-sm:h-10">
              <TabsTrigger
                className="text-body-1"
                onClick={handleUpdateFilter({ categoryId: null })}
                value="all"
              >
                All
              </TabsTrigger>
              {categories.map((category) => (
                <TabsTrigger
                  className="text-body-1"
                  key={category.id}
                  onClick={handleUpdateFilter({ categoryId: category.id })}
                  value={category.id.toString()}
                >
                  {category.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <SearchBar
            className="h-10.5 w-69.5"
            defaultValue={filter.search ?? ""}
            key={filter.search ?? "search-bar"}
            onSearch={handleSearch}
          />
        </Flex>
        <div className={cn("flex gap-5", "max-sm:flex-col max-sm:gap-3")}>
          <BrandFilterSidebar
            currentBrandId={filter.brandId}
            handleUpdateFilter={handleUpdateFilter}
          />
          <ProductGridSection
            filter={filter}
            handleResetFilter={handleResetFilter}
            onOpenFilterModal={() => update(true)}
          />
        </div>
      </div>
      {isOpen && <ProductFilterModal handleIsOpen={update} isOpen={isOpen} />}
    </>
  );
}
