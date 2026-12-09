import type { ReactNode } from "react";

import { BaseImage } from "@shared/ui/base-image";
import { Card } from "@shared/ui/card";

import { cn } from "@seoul-moment/ui";

interface MegazineCardProps {
  title: string | ReactNode;
  imageUrl: string;
}

export function MegazineCard({ title, imageUrl }: MegazineCardProps) {
  return (
    <Card
      className={cn("w-100 gap-5", "max-sm:w-auto")}
      image={
        <BaseImage
          alt=""
          className={cn(
            "h-65 bg-slate-300 object-cover",
            "max-sm:h-52.5 max-sm:w-full",
          )}
          height={260}
          src={imageUrl}
          unoptimized
          width={400}
        />
      }
      title={
        typeof title === "string" ? (
          <span className="max-sm:font-semibold">{title}</span>
        ) : (
          title
        )
      }
    />
  );
}
