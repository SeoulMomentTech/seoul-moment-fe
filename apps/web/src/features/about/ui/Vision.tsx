import Image from "next/image";
import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";
import { Reveal } from "@shared/ui/reveal";

const data = [
  {
    title: "platform",
    contents: "platform_contents",
  },
  {
    title: "trend_magazine",
    contents: "trend_magazine_contents",
  },
  {
    title: "data_analysis",
    contents: "data_analysis_contents",
  },
];

export function Vision() {
  const t = useTranslations();

  return (
    <section
      className={cn(
        "min-w-7xl h-220 py-35 relative w-full bg-black",
        "max-sm:py-12.5 max-sm:h-auto max-sm:min-w-full",
        "text-white",
      )}
    >
      {/* 지구 이미지와 함께 "지평선"으로 읽히도록 좌→우로 그려진다. */}
      <Reveal
        className={cn(
          "absolute bottom-[37%] h-px w-full origin-left bg-white/20",
          "max-sm:hidden",
        )}
        variant="drawX"
      />
      <div className={cn("z-1 relative px-5", "mx-auto max-w-7xl")}>
        <h2
          className={cn(
            "text-title-2 mb-15 font-bold",
            "max-sm:text-title-3 max-sm:mb-10",
          )}
        >
          VISION
        </h2>
        <h3
          className={cn(
            "text-title-3 mb-31 text-center font-bold",
            "max-sm:text-body-3 max-sm:mb-29.5 max-sm:text-start max-sm:font-semibold",
          )}
        >
          {t("vision_title1")}
          <br className="max-sm:hidden" />
          {t("vision_title2")}
        </h3>
        <div
          className={cn(
            "gap-7.5 flex justify-center",
            "max-sm:flex-col max-sm:items-center max-sm:gap-4",
          )}
        >
          {data.map((item, index) => (
            <Reveal
              className={cn(
                "flex flex-col items-center justify-center rounded-full border border-white/50",
                "h-75 w-75 gap-12.5 px-6",
                "duration-slow transition-colors hover:border-white/90",
                "max-sm:h-62.5 max-sm:w-62.5 max-sm:gap-7.5 max-sm:px-4.5",
              )}
              index={index}
              key={item.title}
            >
              <h4 className="text-title-3 max-sm:text-body-1 font-bold">
                {t(item.title)}
              </h4>
              <p className="max-sm:text-body-3 text-center">
                {t(item.contents)}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
      <figure
        className={cn(
          "absolute opacity-45",
          "right-[50%] top-[38%] translate-x-[50%]",
          "max-sm:top-[20%] max-sm:w-full",
        )}
      >
        <Image
          alt=""
          className="h-auto max-sm:w-full"
          height={198}
          src="/about/earth.png"
          width={816}
        />
      </figure>
    </section>
  );
}
