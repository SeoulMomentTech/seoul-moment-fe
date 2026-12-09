import { cn } from "@shared/lib/style";

import { MagazineCardInfo } from "./MagazineCardInfo";

interface MagazineMainCardProps {
  className?: string;
  direction?: "row" | "row-reverse";
}

export function MagazineMainCard({
  className,
  direction = "row",
}: MagazineMainCardProps) {
  return (
    <div
      className={cn(
        "gap-7.5 flex",
        {
          "flex-row-reverse": direction === "row-reverse",
        },
        "max-sm:flex-col max-sm:py-5",
        className,
      )}
    >
      <div
        className={cn(
          "h-81.75 w-76.25 bg-slate-300",
          "max-sm:h-50.5 max-sm:w-full",
        )}
      />
      <MagazineCardInfo />
    </div>
  );
}
