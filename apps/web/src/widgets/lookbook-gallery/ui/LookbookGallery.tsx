import { cn } from "@shared/lib/style";

import { LookbookItem } from "@entities/lookbook";

interface LookbookGalleryProps {
  className?: string;
}

export function LookbookGallery({ className }: LookbookGalleryProps) {
  // Placeholder data
  const items = Array.from({ length: 9 });

  return (
    <div
      className={cn(
        "auto-rows-103 grid grid-cols-3 gap-5",
        "max-sm:auto-rows-30 max-sm:gap-0",
        className,
      )}
    >
      {items.map((_, index) => (
        <LookbookItem className="border border-slate-50" key={`${index + 1}`} />
      ))}
    </div>
  );
}
