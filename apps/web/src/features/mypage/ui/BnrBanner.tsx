import { cn } from "@shared/lib/style";

interface BnrBannerProps {
  className?: string;
}

export function BnrBanner({ className }: BnrBannerProps) {
  return (
    <div
      className={cn(
        "text-body-1 flex h-20 items-center justify-center rounded-lg bg-black/5 text-black/30",
        className,
      )}
    >
      BNR
    </div>
  );
}
