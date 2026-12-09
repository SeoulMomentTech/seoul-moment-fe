"use client";

import { cn } from "@shared/lib/style";

import { Skeleton } from "@seoul-moment/ui";

interface ProductCategoryFilterSkeletonProps {
  className?: string;
}

export function ProductCategoryFilterSkeleton({
  className,
}: ProductCategoryFilterSkeletonProps) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading categories"
      className={cn("flex items-center gap-2.5 max-sm:w-max", className)}
      role="status"
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          className="flex flex-col items-center gap-2 px-2 py-2"
          key={`product-category-filter-skeleton-${i + 1}`}
        >
          <Skeleton className="h-12.5 w-12.5 rounded-full" />
          <Skeleton className="h-4 w-12" />
        </div>
      ))}
    </div>
  );
}
