import type { ReactNode } from "react";
import { useState, type PropsWithChildren } from "react";

import { useTranslations } from "next-intl";

import useProductFilter from "@features/product/model/useProductFilter";
import { cn } from "@shared/lib/style";
import {
  mergeOptionIdList,
  type OptionIdListValue,
} from "@shared/lib/utils/filter";
import FixedBox from "@shared/ui/fixed-box";
import { RefreshIcon } from "@shared/ui/icon";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@shared/ui/sheet";

import { Button } from "@seoul-moment/ui";

type FilterValue = number[] | string | number | null | undefined;
export type Filter = Record<string, FilterValue>;

interface FilterSheetProps extends PropsWithChildren {
  isOpen: boolean;
  handleIsOpen(open: boolean): void;
  content:
    | ((filter: Filter, handleFilter: (newFilter: Filter) => void) => ReactNode)
    | ReactNode;
}

export const FilterSheet = ({
  children,
  isOpen,
  content,
  handleIsOpen,
}: FilterSheetProps) => {
  const {
    filter: defaultFilter,
    handleUpdateFilter,
    handleResetFilter,
  } = useProductFilter();
  const [filter, setFilter] = useState<Filter>(defaultFilter);
  const t = useTranslations();

  const handleApplyFilter = () => {
    handleUpdateFilter(filter)();
    handleIsOpen(false);
  };

  const handleCloseFilter = () => {
    handleIsOpen(false);
    setFilter({});
  };

  const handleRefresh = () => {
    setFilter({});
    handleResetFilter();
  };

  const handleFilter = (newFilter: Filter) => {
    setFilter((prev) => {
      const { optionIdList, ...rest } = newFilter;
      const merged = {
        ...prev,
        ...rest,
      };

      return mergeOptionIdList(merged, optionIdList as OptionIdListValue);
    });
  };

  return (
    <Sheet onOpenChange={(isOpen) => handleIsOpen(isOpen)} open={isOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent
        className="max-w-screen pb-45 flex h-full w-full gap-0"
        hideClose
        side="top"
      >
        <SheetHeader className="pb-7.5 flex pt-5 text-center">
          <span className="font-semibold">{t("select_filter")}</span>
          <SheetTitle className="sr-only" />
          <SheetDescription className="sr-only" />
        </SheetHeader>
        <div className="flex h-full flex-col">
          <div className="border-b border-b-black/20 pb-2.5">
            <div className="flex justify-between px-5">
              <span>{t("search_result")}</span>
              <Button
                className="h-auto w-auto p-0"
                onClick={handleRefresh}
                type="button"
                variant="ghost"
              >
                <RefreshIcon />
              </Button>
            </div>
          </div>
          <div className="scrollbar-medium flex h-full flex-col justify-between overflow-auto">
            <div className="px-5 py-2.5">
              {typeof content === "function"
                ? content(filter, (filter) => {
                    handleFilter(filter);
                  })
                : content}
            </div>
          </div>
          <FixedBox
            className={cn(
              "flex justify-center gap-2 px-5 py-4",
              "border-t border-t-black/20",
            )}
            direction="bottom"
          >
            <Button
              className="flex-1"
              onClick={handleCloseFilter}
              variant="outline"
            >
              {t("close")}
            </Button>
            <Button className="flex-1" onClick={handleApplyFilter}>
              {t("apply")}
            </Button>
          </FixedBox>
        </div>
      </SheetContent>
    </Sheet>
  );
};
