import { SearchIcon } from "lucide-react";

import Image from "next/image";

import { cn } from "@shared/lib/style";
import { LanguageSupport } from "@shared/ui/language-support";

import { Link } from "@/i18n/navigation";

import { Button } from "@seoul-moment/ui";

interface SearchHeaderProps {
  handleClose(): void;
}

const styleMap = {
  menu: "text-body-3 pt-5 pb-5 transition-all hover:border-b hover:border-b-black hover:font-semibold",
};

function SearchHeader({ handleClose }: SearchHeaderProps) {
  return (
    <div className="max-sm:hidden">
      <div
        className={cn(
          "relative mx-auto flex h-full w-full max-w-7xl items-center justify-between",
        )}
      >
        <div className="flex items-center gap-10">
          <Link className="h-full" href="/" onClick={handleClose}>
            <Image
              alt=""
              className="h-full"
              height={24}
              src="/logo.png"
              width={200}
            />
          </Link>
          <ul className="flex gap-10">
            <li>
              <Link
                className={styleMap.menu}
                href="/product"
                onClick={handleClose}
              >
                Product
              </Link>
            </li>
            {/*<li>
    <Link className={styleMap.deskTop.menu} href="/brand">
      Brand
    </Link>
  </li>*/}
            {/*<li>
    <Link className={styleMap.deskTop.menu} href="/magazine">
      Magazine
    </Link>
  </li>*/}
          </ul>
        </div>
        <div className="items-center-safe flex gap-10">
          <div>
            <Button
              className="min-w-25 h-8 justify-start px-2.5"
              variant="outline"
            >
              <SearchIcon className="mr-2.5" height={16} width={16} />
              <div className="mr-1 flex aspect-square w-5 items-center justify-center rounded-[5px] bg-black/20">
                <span className="text-foreground text-body-5">/</span>
              </div>
              <span className="text-body-3">를 눌러 검색하세요</span>
            </Button>
          </div>
          <ul className="flex items-center gap-10">
            <li>
              <Link
                className={styleMap.menu}
                href="/about"
                onClick={handleClose}
              >
                About
              </Link>
            </li>
            <li>
              <Link
                className={styleMap.menu}
                href="/contact"
                onClick={handleClose}
              >
                Contact
              </Link>
            </li>
            <li className="text-body-3 h-14 py-5">
              <LanguageSupport />
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default SearchHeader;
