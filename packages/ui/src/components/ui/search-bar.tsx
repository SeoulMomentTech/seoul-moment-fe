import * as React from "react";

import { Search } from "lucide-react";

import { cn } from "../../lib/utils";

export interface SearchBarProps extends React.ComponentProps<"input"> {
  onSearch?(value: string): void;
}

const SearchBar = React.forwardRef<HTMLInputElement, SearchBarProps>(
  ({ className, onSearch, ...props }, ref) => {
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && onSearch) {
        onSearch(e.currentTarget.value);
      }
      if (props.onKeyDown) {
        props.onKeyDown(e);
      }
    };

    return (
      <div className={cn("relative flex w-full items-center", className)}>
        <input
          className={cn(
            "h-full w-full rounded-sm border border-black/20 bg-white px-3 pr-11",
            "text-body-3 leading-none text-black placeholder:text-black/20",
            "focus:outline-none focus:ring-0",
            "disabled:cursor-not-allowed disabled:bg-black/5",
          )}
          onKeyDown={handleKeyDown}
          ref={ref}
          {...props}
        />
        <Search
          className="pointer-events-none absolute right-3 text-black/20"
          size={24}
        />
      </div>
    );
  },
);
SearchBar.displayName = "SearchBar";

export { SearchBar };
