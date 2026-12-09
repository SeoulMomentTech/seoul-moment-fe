import { ChevronDown } from "lucide-react";

import { cn } from "@shared/lib/style";
import type { SortOption } from "@shared/services/product";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@shared/ui/dropdown-menu";

import { Button, Skeleton } from "@seoul-moment/ui";

import useProductFilter from "../../model/useProductFilter";
import useProductSortFilter from "../../model/useProductSortFilter";

export function SortFilter() {
  const { data } = useProductSortFilter();
  const { filter, handleUpdateFilter } = useProductFilter();

  const handleClick = ({ sort, sortColumn }: SortOption) => {
    const newFilter = {
      sort,
      sortColumn,
    };

    handleUpdateFilter(newFilter)();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className={cn(
            "flex h-full gap-1 p-0 hover:bg-transparent",
            "max-sm:text-body-3",
          )}
          size="sm"
          variant="ghost"
        >
          <span>
            {
              data.sortMap[
                filter?.sortColumn && filter?.sort
                  ? `${filter.sortColumn}_${filter.sort}`
                  : "createDate_DESC"
              ].name
            }
          </span>
          <ChevronDown height={16} width={16} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="focus:ring-transparent! text-body-3 min-w-16.5 max-md:min-w-30 bg-white"
        side="bottom"
      >
        <DropdownMenuGroup>
          {data.list.map((item) => (
            <DropdownMenuItem key={item.id} onClick={() => handleClick(item)}>
              {item.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SortFilterSkeleton() {
  return (
    <div className="flex items-center gap-1.5">
      <Skeleton
        className={cn("w-27.5 h-8 rounded-md", "max-sm:h-7.5 max-sm:w-22")}
      />
      <Skeleton className="h-4 w-4 rounded-full" />
    </div>
  );
}
