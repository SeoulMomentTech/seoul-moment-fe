import { cn } from "@shared/lib/style";

import { Skeleton } from "@seoul-moment/ui";

const styleMap = {
  desktop: {
    section: "mx-auto flex h-150 max-w-7xl min-w-7xl pt-14",
    image: "h-full w-[50%] object-cover",
    titleBox: "w-[50%] bg-surface-soft pt-15 px-10",
  },
  mobile: {
    section:
      "max-sm:flex max-sm:flex-col max-sm:min-w-auto max-sm:w-full max-sm:min-h-171.5 max-sm:h-auto",
    image: "max-sm:w-full max-sm:h-100",
    titleBox: "max-sm:w-full max-sm:py-10 max-sm:px-5",
    category: "",
  },
};

function ArticleDetailLoading() {
  return (
    <div>
      <section
        className={cn(styleMap.desktop.section, styleMap.mobile.section)}
      >
        <Skeleton className="h-full w-[50%] max-sm:w-full" />
        <div
          className={cn(styleMap.desktop.titleBox, styleMap.mobile.titleBox)}
        >
          <div className="gap-7.5 max-sm:mb-7.5 mb-10 flex flex-col max-sm:gap-5">
            <div className="flex flex-col gap-2.5">
              <Skeleton className="w-30 h-5 max-sm:h-4" />
              <Skeleton className="w-55 max-sm:h-7.5 h-20" />
            </div>
            <Skeleton className="max-sm:h-4.5 h-5 w-full" />
          </div>
          <div
            className={cn(
              "flex flex-col gap-2.5",
              "max-sm:flex-row-reverse max-sm:items-center max-sm:justify-end max-sm:gap-0",
            )}
          >
            <Skeleton className="w-30 max-sm:h-4.5 h-5" />
            <span className="mx-2.5 hidden h-2 w-px max-sm:block max-sm:bg-black/40" />
            <div className="flex items-center gap-2.5 max-sm:gap-1">
              <Skeleton className="h-10 w-10 rounded-full max-sm:h-6 max-sm:w-6" />
              <Skeleton className="max-sm:h-4.5 h-5 w-10" />
            </div>
          </div>
        </div>
      </section>
      <section className="w-7xl pt-25 max-sm:pt-12.5 mx-auto min-h-[1700px] text-center max-sm:w-full">
        <Skeleton className="h-full w-full" />
      </section>
    </div>
  );
}

export default ArticleDetailLoading;
