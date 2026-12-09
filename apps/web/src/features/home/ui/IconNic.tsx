import { SectionWithLabel } from "@shared/ui/section-with-label";

import { Link } from "@/i18n/navigation";

export function IconNic() {
  return (
    <SectionWithLabel
      className="mt-15 pb-12.5 w-full gap-3.5 px-10"
      label={
        <div className="flex w-full items-center justify-between">
          <h2 className="text-body-1">
            <b>THE ICONIC SILHOUETTES</b>
          </h2>
          <Link className="hover:underline" href="/">
            More
          </Link>
        </div>
      }
    >
      <div>
        <div className="min-h-150 flex w-full">
          <div className="flex-1 bg-gray-300" />
          <div className="flex-1 bg-gray-300" />
          <div className="flex-1 bg-gray-300" />
        </div>
      </div>
    </SectionWithLabel>
  );
}
