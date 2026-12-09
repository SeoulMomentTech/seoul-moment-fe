"use client";

import { useEffect } from "react";

import { type HTTPError, isKyError } from "ky";
import Image from "next/image";

import { Link } from "@/i18n/navigation";

import * as Sentry from "@sentry/nextjs";
import { Button } from "@seoul-moment/ui";
import type { ExtendedHTTPError } from "@shared/services";

interface GlobalErrorProps {
  error: Error & { digest?: string };
}

const DEFAULT_ERROR = {
  title: "Something went wrong",
  description: [
    "Something went wrong",
    "An unexpected error has occurred.",
    "Please try again later.",
  ],
};

const SERVER_ERROR = {
  title: "500 Error",
  description: [
    "Internal Server Error",
    "Sorry, something went wrong on our side.",
    "Please try again later.",
  ],
};

function resolveErrorContent(error: Error) {
  if (isKyError(error)) {
    const status = (error as HTTPError).response?.status;

    if (status && status >= 500) {
      return {
        title: `${status} Error`,
        description: SERVER_ERROR.description,
      };
    }
  }

  return DEFAULT_ERROR;
}

export default function GlobalError({ error }: GlobalErrorProps) {
  const { title, description } = resolveErrorContent(error);

  useEffect(() => {
    // 이미 다른 곳(ky, React Query)에서 보고된 에러가 아니라면 Sentry로 전송
    if (!(error as ExtendedHTTPError).isReported) {
      Sentry.captureException(error);
    }
  }, [error]);

  return (
    <div className="gap-15 pt-39 max-sm:pt-34 flex flex-col items-center max-sm:px-5">
      <div className="gap-7.5 flex flex-col items-center text-center">
        <div className="flex flex-col items-center gap-3">
          <figure className="h-15 w-15 max-sm:h-12.5 max-sm:w-12.5">
            <Image alt="" height={60} src="/404.png" width={60} />
          </figure>
          <h1 className="text-title-2 max-sm:text-title-3 font-extrabold">
            {title}
          </h1>
        </div>
        <div className="max-sm:text-body-3">
          {description.map((line) => (
            <p key={line}>{line}</p>
          ))}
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
