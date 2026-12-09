import { MagazineCardInfo } from "@entities/magazine/ui/MagazineCardInfo";
import { cn } from "@shared/lib/style";

import { MagazineMainCard } from "@entities/magazine";

export function MagazineFeatured() {
  return (
    <div className={cn("h-188.5 flex gap-10", "max-sm:h-auto max-sm:flex-col")}>
      <div
        className={cn(
          "w-157.5 px-7.5 py-12.5 flex flex-col justify-end bg-slate-200",
          "max-sm:h-186 max-sm:w-full max-sm:px-5 max-sm:py-10",
        )}
      >
        <MagazineCardInfo className="w-full" size="large" textColor="white" />
      </div>
      <div className={cn("gap-25 flex flex-col", "max-sm:gap-0 max-sm:px-5")}>
        <MagazineMainCard />
        <MagazineMainCard direction="row-reverse" />
      </div>
    </div>
  );
}
