import { cn } from "../lib/style";

interface DividerProps {
  className?: string;
}

export default function Divider({ className }: DividerProps) {
  return (
    <span className={cn("mx-2.5 hidden h-2 w-px max-sm:block", className)} />
  );
}
