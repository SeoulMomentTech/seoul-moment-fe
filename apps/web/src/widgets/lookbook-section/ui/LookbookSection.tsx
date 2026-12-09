"use client";

import { useState, useEffect } from "react";

import { ChevronDown } from "lucide-react";

import { cn } from "@shared/lib/style";
import { SectionWithLabel } from "@shared/ui/section-with-label";

import { Button } from "@seoul-moment/ui";
import { Tabs, TabsList, TabsTrigger } from "@seoul-moment/ui";
import { LookbookGallery } from "@widgets/lookbook-gallery";

export function LookbookSection() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    // This is where data fetching logic will go based on filter and page
    // For now, it's a placeholder.
  }, [filter, page]);

  return (
    <SectionWithLabel
      className="pb-25 pt-35 max-sm:pb-12.5"
      label={
        <div className={cn("mb-7.5", "max-sm:mb-5 max-sm:px-5")}>
          <h3 className={cn("text-title-2", "max-sm:text-title-4")}>
            <b>LOOKBOOK</b>
          </h3>
        </div>
      }
    >
      <Tabs
        className="border-b border-b-black/10 max-sm:pl-5"
        defaultValue={filter}
        onValueChange={setFilter}
      >
        <TabsList className="h-12.5 gap-7.5 flex items-center">
          <TabsTrigger className="text-body-1" value="all">
            All
          </TabsTrigger>
          <TabsTrigger className="text-body-1" value="fashion">
            Fashion
          </TabsTrigger>
          <TabsTrigger className="text-body-1" value="beauty">
            Beauty
          </TabsTrigger>
          <TabsTrigger className="text-body-1" value="accessories">
            Accessories
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="mb-5 mt-10 flex justify-between max-sm:px-5">
        <span>총 1,002,622</span>
        <div className="flex gap-1">
          인기순
          <ChevronDown height={16} width={16} />
        </div>
      </div>
      <LookbookGallery />
      <div
        className={cn(
          "mt-8 flex items-center justify-center",
          "max-sm:mt-7 max-sm:px-5",
        )}
      >
        <Button
          className={cn(
            "rounded-sm border border-black/20 bg-white px-5 py-4 text-black",
            "cursor-pointer hover:bg-white",
            "max-sm:w-full",
          )}
          onClick={() => setPage((p) => p + 1)}
        >
          더보기
        </Button>
      </div>
    </SectionWithLabel>
  );
}
