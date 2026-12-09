import Image from "next/image";

import { cn } from "@shared/lib/style";

interface AvatarBadgeProps {
  className?: string;
  avatarUrl?: string;
  name?: string;
}

export function AvatarBadge({ className, name, avatarUrl }: AvatarBadgeProps) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div
        className={cn(
          "h-8 w-8 overflow-hidden rounded-full border border-black/10",
          "max-sm:h-6 max-sm:w-6",
        )}
      >
        <Image
          alt={name ?? ""}
          className="h-full w-full"
          height={32}
          src={avatarUrl ?? ""}
          width={32}
        />
      </div>
      {name && <span className="text-body-3">{name}</span>}
    </div>
  );
}
