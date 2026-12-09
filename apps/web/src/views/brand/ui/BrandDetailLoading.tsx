import { cn } from "@shared/lib/style";

import { Skeleton } from "@seoul-moment/ui";

export default function BrandDetailLoading() {
  return (
    <div>
      <section
        className={cn(
          "h-214 min-w-7xl max-sm:h-114 mx-auto max-w-[1928px] pt-14",
          "max-sm:min-w-auto max-sm:max-w-none",
        )}
      >
        <Skeleton className="h-full w-full" />
      </section>
      <article
        className={cn("w-7xl pt-25 mx-auto", "max-sm:pt-22.5 max-sm:w-full")}
      >
        <div
          className={cn(
            "pb-25 flex gap-32",
            "max-sm:pb-22.5 max-sm:flex-col max-sm:gap-10",
          )}
        >
          <div
            className={cn(
              "min-w-130.5 gap-7.5 flex flex-col font-semibold",
              "max-sm:min-w-full max-sm:gap-5 max-sm:px-5",
            )}
          >
            <Skeleton className="w-125 h-10 max-sm:w-full" />
            <Skeleton className="h-15 w-95 max-sm:w-full" />
          </div>
          <div
            className={cn(
              "gap-15 flex flex-col",
              "max-sm:flex-col-reverse max-sm:gap-10 max-sm:px-5",
            )}
          >
            <div className={cn("gap-7.5 flex flex-col", "max-sm:gap-5")}>
              <Skeleton className="h-5.5" />
              <Skeleton className="h-55" />
            </div>
            <div className={cn("flex gap-5", "max-sm:flex-col max-sm:gap-10")}>
              <div className="flex max-sm:justify-start">
                <Skeleton
                  className={cn(
                    "h-125 w-76.25 bg-slate-300",
                    "max-sm:h-80 max-sm:w-52",
                  )}
                />
              </div>
              <div className="flex max-sm:justify-end">
                <Skeleton
                  className={cn(
                    "h-125 w-76.25 bg-slate-300",
                    "max-sm:h-80 max-sm:w-52",
                  )}
                />
              </div>
            </div>
          </div>
        </div>
        <div
          className={cn(
            "gap-16.25 pb-35 flex",
            "max-sm:pb-22.5 max-sm:flex-col max-sm:gap-10 max-sm:px-5",
          )}
        >
          <div
            className={cn(
              "h-160 min-w-146.25 bg-slate-300",
              "max-sm:h-100 max-sm:min-w-full",
            )}
          >
            <Skeleton className="" />
          </div>

          <div className="flex flex-col justify-end gap-5">
            <Skeleton className="h-11.25" />
            <Skeleton className="h-60" />
          </div>
        </div>
      </article>
      <Skeleton
        className={cn(
          "h-200 min-h-200 min-w-7xl mx-auto max-w-[1928px]",
          "max-sm:min-w-auto max-sm:h-60 max-sm:min-h-60 max-sm:max-w-none",
        )}
      />
      <article
        className={cn(
          "w-7xl gap-15 pb-25 pt-35 mx-auto flex flex-col",
          "max-sm:pb-12.5 max-sm:pt-22.5 max-sm:w-full max-sm:gap-10 max-sm:px-5",
        )}
      >
        <Skeleton className="h-15 w-87.5 max-sm:w-87.5" />

        <div className="flex items-center justify-center">
          <Skeleton
            className={cn("h-150 w-211.5", "max-sm:h-61 max-sm:w-full")}
          />
        </div>
        <Skeleton className="max-sm:h-15 h-10 w-full" />
      </article>
    </div>
  );
}
