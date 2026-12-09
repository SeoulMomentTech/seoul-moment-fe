"use client";

import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@seoul-moment/ui";

import { InterestBrandTab } from "./InterestBrandTab";
import { InterestProductTab } from "./InterestProductTab";
import { InterestRecentTab } from "./InterestRecentTab";
import { useMyPageTab, type MyPageTab } from "../model/useMyPageTab";

interface InterestSectionProps {
  className?: string;
}

const TRIGGER_CLASS =
  "h-auto flex-none rounded-none border-b-2 border-transparent bg-transparent px-0 pb-4 pt-2.5 text-body-3 font-semibold text-black/40 data-[state=active]:border-b-black data-[state=active]:text-black max-sm:data-[state=active]:font-semibold sm:pt-3 sm:pb-5 sm:text-body-2 sm:font-medium";

export function InterestSection({ className }: InterestSectionProps) {
  const t = useTranslations();
  const { tab, setTab } = useMyPageTab();

  return (
    <section className={cn("flex flex-col gap-5", className)}>
      <h2 className="text-title-4 sm:text-title-3 font-bold text-black">
        {t("favorites")}
      </h2>

      <Tabs
        className="gap-6"
        onValueChange={(v) => setTab(v as MyPageTab)}
        value={tab}
      >
        <TabsList className="sm:gap-7.5 h-auto w-full justify-start gap-5 rounded-none border-b border-b-black/10 bg-transparent p-0">
          <TabsTrigger className={TRIGGER_CLASS} value="product">
            {t("tab_product")}
          </TabsTrigger>
          <TabsTrigger className={TRIGGER_CLASS} value="brand">
            {t("tab_brand")}
          </TabsTrigger>
          <TabsTrigger className={TRIGGER_CLASS} value="recent">
            {t("recently_viewed")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="product">
          <InterestProductTab />
        </TabsContent>
        <TabsContent value="brand">
          <InterestBrandTab />
        </TabsContent>
        <TabsContent value="recent">
          <InterestRecentTab />
        </TabsContent>
      </Tabs>
    </section>
  );
}
