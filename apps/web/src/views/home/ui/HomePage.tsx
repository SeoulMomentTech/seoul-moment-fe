import PrimeSection from "@/features/home/ui/PrimeSection";

import { News, Article, ContactUS, NowOnSale } from "@features/home";

export function HomePage() {
  return (
    <>
      <PrimeSection />
      <div className="w-7xl mx-auto max-sm:w-auto max-sm:px-0">
        <NowOnSale />
        <News />
        <Article />
        <ContactUS />
      </div>
    </>
  );
}
