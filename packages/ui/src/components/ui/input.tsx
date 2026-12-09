import { cn } from "../../lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "w-full rounded-sm border border-black/20 px-3 py-4",
        "disabled:cursor-not-allowed disabled:bg-black/5",
        "placeholder:text-black/40",
        className,
      )}
      data-slot="input"
      type={type}
      {...props}
    />
  );
}

export { Input };
