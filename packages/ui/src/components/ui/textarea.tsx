import * as React from "react";

import { cn } from "../../lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "w-full rounded-sm border border-black/20 px-3 py-4",
        "disabled:cursor-not-allowed disabled:bg-black/5",
        "placeholder:text-black/20",
        className,
      )}
      data-slot="textarea"
      {...props}
    />
  );
}
export { Textarea };
