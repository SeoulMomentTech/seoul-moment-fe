import { cn } from "@shared/lib/style";

import { Skeleton } from "@seoul-moment/ui";

const DESKTOP_CARD_COUNT = 15;
const MOBILE_CARD_COUNT = 8;

export default function ProductListLoading() {
  return (
    <div>
      <section
        className={cn("w-330 pt-26.5 mx-auto", "max-sm:w-full max-sm:pt-14")}
      >
        {/* Banner */}
        <Skeleton
          className={cn("h-120 mb-10 w-full", "max-sm:mb-5 max-sm:h-60")}
        />

        <div className="px-5">
          {/* Desktop */}
          <div className={cn("pb-25 flex flex-col gap-10", "max-sm:hidden")}>
            {/* Category tabs + search */}
            <div className="flex items-center justify-between border-b border-black/10">
              <div className="h-12.5 gap-7.5 flex items-center">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <Skeleton
                    className="h-5 w-12"
                    key={`product-tab-${idx + 1}`}
                  />
                ))}
              </div>
              <Skeleton className="h-10.5 w-69.5" />
            </div>

            <div className="flex gap-5">
              {/* Brand filter sidebar */}
              <aside className="min-w-49.25">
                <Skeleton className="w-30 mb-5 h-7" />
                <div className="flex flex-col gap-6">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <Skeleton
                      className="h-5 w-full"
                      key={`product-brand-filter-${idx + 1}`}
                    />
                  ))}
                </div>
              </aside>

              {/* Grid section */}
              <section className="flex flex-col gap-5">
                <div className="mb-5 flex items-center justify-end gap-3">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="w-15 h-5" />
                  <Skeleton className="w-15 h-5" />
                </div>
                <div
                  className={cn(
                    "min-h-171.75 w-265.75 flex flex-wrap gap-x-5 gap-y-10",
                  )}
                >
                  {Array.from({ length: DESKTOP_CARD_COUNT }).map((_, idx) => (
                    <ProductCardSkeleton key={`product-card-${idx + 1}`} />
                  ))}
                </div>
              </section>
            </div>
          </div>

          {/* Mobile */}
          <div
            className={cn("hidden", "max-sm:flex max-sm:flex-col max-sm:gap-5")}
          >
            <div className="gap-y-7.5 grid grid-cols-2 gap-x-3">
              {Array.from({ length: MOBILE_CARD_COUNT }).map((_, idx) => (
                <ProductCardSkeleton key={`product-card-mobile-${idx + 1}`} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductCardSkeleton() {
  return (
    <div className="w-49 flex h-fit flex-col gap-2.5 max-sm:w-full">
      <Skeleton className="h-49 w-49 max-sm:aspect-square max-sm:h-auto max-sm:w-full" />
      <Skeleton className="h-4 w-[70%]" />
      <Skeleton className="h-4 w-[90%]" />
      <Skeleton className="h-4 w-[40%]" />
    </div>
  );
}
