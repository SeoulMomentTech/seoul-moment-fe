import type { ReactNode } from "react";

import { cn } from "@shared/lib/style";

interface CardProps {
  image?: ReactNode;
  title: string | ReactNode;
  subTitle?: string | ReactNode;
  extraInfo?: string | ReactNode;
  className?: string;
  contentWrapperClassName?: string;
}

export function Card({
  className,
  image,
  title,
  subTitle,
  extraInfo,
  contentWrapperClassName,
}: CardProps) {
  return (
    <div className={cn("gap-7.5 flex flex-col", className)}>
      {image}
      <div className={cn("gap-7.5 flex flex-col", contentWrapperClassName)}>
        <div
          className={cn(
            "flex flex-col gap-2.5",
            "max-sm:h-full max-sm:justify-between",
          )}
        >
          {title}
          {subTitle}
        </div>
        {extraInfo}
      </div>
    </div>
  );
}
