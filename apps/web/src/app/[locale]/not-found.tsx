import Image from "next/image";

import { Link } from "@/i18n/navigation";

import { Button } from "@seoul-moment/ui";

export default function NotFound() {
  return (
    <div className="gap-15 pt-39 max-sm:pt-34 flex flex-col items-center max-sm:px-5">
      <div className="gap-7.5 flex flex-col items-center text-center">
        <div className="flex flex-col items-center gap-3">
          <figure className="h-15 w-15 max-sm:h-12.5 max-sm:w-12.5">
            <Image alt="" height={60} src="/404.png" width={60} />
          </figure>
          <h1 className="text-title-2 max-sm:text-title-3 font-semibold">
            404 Error
          </h1>
        </div>
        <div className="max-sm:text-body-3">
          <p>The requested page could not be found :(</p>
          <p>Please check the URL and try again.</p>
        </div>
      </div>
      <Button
        asChild
        className="w-46.5 h-12 whitespace-pre font-semibold max-sm:w-full"
      >
        <Link href="/" replace>
          Back to Home
        </Link>
      </Button>
    </div>
  );
}
