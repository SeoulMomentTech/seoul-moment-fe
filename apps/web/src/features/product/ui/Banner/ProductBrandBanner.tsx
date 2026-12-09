import { Share2Icon } from "lucide-react";

import Image from "next/image";
import { useTranslations } from "next-intl";

import { useBrandBanner } from "@entities/brand/model/hooks/useBrandBanner";
import { useLanguage } from "@shared/lib/hooks";
import { useModal } from "@shared/lib/hooks";
import { cn } from "@shared/lib/style";
import { LikeCount } from "@shared/ui/like-count";

import { Link } from "@/i18n/navigation";

import { useBrandLikeToggle } from "@entities/brand";
import { Button, Flex } from "@seoul-moment/ui";

interface ProductBrandBannerProps {
  id: number;
}

export default function ProductBrandBanner({ id }: ProductBrandBannerProps) {
  const { openModal } = useModal();
  const languageCode = useLanguage();
  const { data } = useBrandBanner({
    params: {
      brandId: id,
      languageCode,
    },
    options: {
      queryKey: ["productBrandBanner", id, languageCode],
      throwOnError: true,
    },
  });
  const t = useTranslations();

  const { liked, count, handleToggleLike } = useBrandLikeToggle({
    brandId: id,
    isLiked: data?.isLiked ?? false,
    likeCount: data?.like ?? 0,
  });

  if (!data) return <BannerSkeleton />;

  return (
    <div
      className={cn(
        "mb-10 flex gap-10",
        "max-sm:min-h-100 max-sm:flex-col max-sm:gap-5",
      )}
    >
      <div
        className={cn(
          "h-75 w-130.5 bg-slate-300",
          "max-sm:h-51.75 max-sm:w-full",
        )}
      >
        <Image
          alt=""
          className="h-full w-full object-cover"
          height={400}
          preload
          src={data.banner}
          width={600}
        />
      </div>
      <div className="flex flex-1 flex-col gap-5 px-5">
        <div
          className={cn(
            "flex items-center justify-between",
            "max-sm:items-start",
          )}
        >
          <div>
            <h2
              className={cn(
                "text-title-2 mb-3 font-bold",
                "max-sm:text-title-3",
              )}
            >
              {data?.name}
            </h2>
            <p className="text-black/50">{data?.englishName}</p>
          </div>
          <Flex align="center" color="">
            <LikeCount
              active={liked}
              count={count}
              iconSize={20}
              onClick={handleToggleLike}
            />
            <Button
              className="h-auto w-auto rounded-full p-3"
              onClick={() => openModal("share")}
              type="button"
              variant="ghost"
            >
              <Share2Icon height={20} width={20} />
            </Button>
          </Flex>
        </div>
        <div className={cn("flex flex-col gap-10", "max-sm:gap-5")}>
          <p className="text-body-3">{data?.description ?? ""}</p>
          <Button
            className={cn(
              "w-fit",
              "max-sm:text-body-3 max-sm:h-9.5 max-sm:w-full",
            )}
            variant="outline"
          >
            <Link href={`/brand/${id}`}>{t("learn_more_brand")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

const BannerSkeleton = () => {
  const t = useTranslations();

  return (
    <div
      className={cn(
        "mb-10 flex gap-10",
        "max-sm:min-h-100 max-sm:flex-col max-sm:gap-5",
      )}
    >
      <div
        className={cn(
          "h-75 min-w-130.5 bg-slate-300",
          "max-sm:h-51.75 max-sm:min-w-full max-sm:max-w-full",
        )}
      />
      <div className="flex w-full flex-col gap-5">
        <div
          className={cn(
            "w-125 h-10 bg-slate-300",
            "max-sm:h-7.5 max-sm:w-full",
          )}
        />
        <div className={cn("flex flex-col gap-10", "max-sm:gap-5")}>
          <div className="w-125 h-[17.5px] bg-slate-300 max-sm:w-full" />
          <Button
            className={cn(
              "w-fit",
              "max-sm:text-body-3 max-sm:h-9.5 max-sm:w-full",
            )}
            variant="outline"
          >
            {t("learn_more_brand")}
          </Button>
        </div>
      </div>
    </div>
  );
};
