import { EyeIcon, HeartIcon } from "lucide-react";

import { cn } from "@shared/lib/style";
import Divider from "@shared/ui/divider";

// 추후 데이터 연동시 props 확장 필요
interface MagazineCardInfoProps {
  className?: string;
  textColor?: "white" | "black";
  size?: "large" | "normal";
}

const styleMap = {
  large: {
    title: "text-title-2 max-sm:text-title-3",
    category: "text-body-3 max-sm:text-body-5",
    content: "text-body-2 max-sm:text-body-3",
    author: "text-body-3 max-sm:text-body-4",
    date: "text-body-3 max-sm:text-body-4",
  },
  normal: {
    title: "text-body-2 max-sm:text-body-1 ",
    category: "text-body-4 max-sm:text-body-5",
    content: "text-body-3 max-sm:text-body-3",
    author: "text-body-3 max-sm:text-body-3",
    date: "text-body-3 max-sm:text-body-3",
  },
};

export function MagazineCardInfo({
  className,
  textColor,
  size = "normal",
}: MagazineCardInfoProps) {
  return (
    <div
      className={cn(
        "w-68.75 flex flex-col justify-center gap-5",
        textColor === "white" ? "text-white" : "text-black",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <span className={styleMap[size].category}>SNEAKERS</span>
        <div className="flex items-center">
          <div className="flex items-center gap-1">
            <HeartIcon height={14} width={14} />
            <span>100</span>
          </div>
          <Divider
            className={cn(
              "mx-2 block",
              textColor === "white" ? "bg-white/40" : "bg-black/40",
            )}
          />
          <div className="flex gap-1">
            <EyeIcon height={14} width={14} />
            <span>100</span>
          </div>
        </div>
      </div>
      <h3 className={styleMap[size].title}>
        <b>사계절 신어도 좋은 여름 신발 추천, 베드락 샌들의 마운틴 글루</b>
      </h3>
      <p className={styleMap[size].content}>요약 내용입니다.</p>
      <div className={cn("flex flex-col gap-10", "max-sm:gap-7.5")}>
        <span
          className={cn(
            "max-sm:hidden",
            textColor === "white" ? "text-white" : "text-black/40",
            styleMap[size].date,
          )}
        >
          2025.05.26
        </span>
        <div className="flex items-center">
          <div className="flex items-center gap-1">
            <div className="h-6 w-6 rounded-full bg-slate-300" />
            <span className={styleMap[size].author}>작가명</span>
          </div>
          <Divider
            className={cn(
              textColor === "white" ? "bg-white/40" : "bg-black/40",
            )}
          />
          <span
            className={cn(
              "hidden max-sm:inline",
              textColor === "white" ? "text-white" : "text-black",
              styleMap[size].date,
            )}
          >
            2025.05.26
          </span>
        </div>
      </div>
    </div>
  );
}
