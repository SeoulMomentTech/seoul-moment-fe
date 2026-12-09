import { cn } from "@shared/lib/style";
import { formatDateTime } from "@shared/lib/utils";
import { BaseImage } from "@shared/ui/base-image";

export interface DetailMainProps {
  imageUrl: string;
  category: string;
  title: string;
  summary: string;
  date: string;
  author: string;
  avatarUrl: string;
}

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

export function DetailMain({
  title,
  summary,
  date,
  author,
  category,
  imageUrl,
  avatarUrl,
}: DetailMainProps) {
  return (
    <section className={cn(styleMap.desktop.section, styleMap.mobile.section)}>
      <BaseImage
        alt={title}
        className={cn(styleMap.desktop.image, styleMap.mobile.image)}
        height={1200}
        preload
        src={imageUrl}
        width={4000}
      />
      <div className={cn(styleMap.desktop.titleBox, styleMap.mobile.titleBox)}>
        <div
          className={cn(
            "gap-7.5 mb-10 flex flex-col",
            "max-sm:mb-7.5 max-sm:gap-5",
          )}
        >
          <div className="flex flex-col gap-2.5">
            <span className="max-sm:text-body-5 font-semibold">{category}</span>
            <h1 className="max-sm:text-title-3 text-title-1 font-semibold">
              {title}
            </h1>
          </div>
          <p className="max-sm:text-body-3">{summary}</p>
        </div>
        <div
          className={cn(
            "flex flex-col gap-2.5 font-semibold",
            "max-sm:text-body-3 max-sm:flex-row-reverse max-sm:items-center max-sm:justify-end max-sm:gap-0",
          )}
        >
          <span>{formatDateTime(date, "yyyy.MM.dd (EEE)")}</span>
          <span className="mx-2.5 hidden h-2 w-px max-sm:block max-sm:bg-black/40" />
          <div className="flex items-center gap-2.5 max-sm:gap-1">
            <figure className="h-10 w-10 overflow-hidden rounded-full bg-slate-300 max-sm:h-6 max-sm:w-6">
              <BaseImage
                alt={author}
                className="h-full w-full"
                height={50}
                src={avatarUrl}
                width={50}
              />
            </figure>
            <span>{author}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
