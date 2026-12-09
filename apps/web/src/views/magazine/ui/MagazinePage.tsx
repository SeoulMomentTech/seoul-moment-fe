import { cn } from "@shared/lib/style";
import { SectionWithLabel } from "@shared/ui/section-with-label";

import { Link } from "@/i18n/navigation";

import { LookbookSection } from "@widgets/lookbook-section";
import { MagazineFeatured } from "@widgets/magazine-featured";
import { NewsList } from "@widgets/news-list";

export function MagazinePage() {
  return (
    <section className={cn("w-7xl mx-auto pt-14", "max-sm:w-full")}>
      <MagazineFeatured />
      <LookbookSection />
      <SectionWithLabel
        className={cn("py-25", "max-sm:py-12.5 max-sm:px-5")}
        label={
          <div
            className={cn(
              "mb-7.5 flex w-full items-end justify-between",
              "max-sm:mb-5",
            )}
          >
            <h3 className={cn("text-title-2", "max-sm:text-title-4")}>
              <b>NEWS & Article</b>
            </h3>
            <Link
              className={cn(
                "text-body-3 hover:underline",
                "max-sm:text-body-4",
              )}
              href="/"
            >
              More
            </Link>
          </div>
        }
      >
        <NewsList />
      </SectionWithLabel>
    </section>
  );
}
