import { cn } from "@shared/lib/style";

import { Skeleton } from "@seoul-moment/ui";

export default function ProductDetailLoading() {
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
          {/* 갤러리 */}
          <Skeleton
            className={cn(
              "h-140 w-140 shrink-0",
              "max-sm:h-93.75 max-sm:w-full",
            )}
          />
          {/* 상품 정보 */}
          <div className="flex w-full flex-col max-sm:px-5">
            <Skeleton className="mb-5 h-9 w-[70%] max-sm:h-6" />
            <div className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-10 w-10 rounded-full" />
                <Skeleton className="w-30 h-5" />
              </div>
              <Skeleton className="w-12.5 h-5" />
            </div>
            <div
              className={cn(
                "gap-7.5 flex flex-col border-b border-b-black/10 pb-5 pt-2.5",
                "max-sm:gap-5",
              )}
            >
              <Skeleton className="h-5 w-40" />
              <div className="flex flex-col gap-5">
                <Skeleton className="w-50 h-5" />
                <Skeleton className="w-45 h-7" />
              </div>
            </div>
            <div
              className={cn(
                "pb-12.5 flex flex-col gap-5 pt-5",
                "max-sm:gap-4 max-sm:pb-4",
              )}
            >
              <Skeleton className="h-5 w-60" />
              <Skeleton className="w-55 h-5" />
              <Skeleton className="w-50 h-5" />
            </div>
          </div>
        </div>
        {/* 상세 이미지 */}
        <Skeleton
          className={cn("mt-12.5 h-200 w-full", "max-sm:mt-7.5 max-sm:h-100")}
        />
      </section>
    </div>
  );
}
