"use client";

import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";
import { toNTCurrency } from "@shared/lib/utils";
import type { UserOrderShippingOptionQuote } from "@shared/services/userOrder";

import { toShippingReasonMessage } from "@entities/shipping";

import { getCvsChainLabel } from "../model/cvsChain";
import { getCommonUnavailableReason } from "../model/shippingOptions";

interface OrderShippingOptionListProps {
  options: ReadonlyArray<UserOrderShippingOptionQuote>;
  /** 배송지 주소 없이 계산한 값인지. 택배 금액이 본섬 기준 예상이라는 표시를 붙인다 */
  isHomeEstimated: boolean;
  /** 금액을 다시 묻는 중. 지금 보이는 값은 직전 입력 기준이다 */
  isRecalculating: boolean;
  /** 상품 아이템 id → 상품명. 어느 상품 때문에 막혔는지 알릴 때 쓴다 */
  productNames: ReadonlyMap<number, string>;
}

/**
 * 받는 방법별 박스 수·대만 국내 배송비 비교. 고르는 것은 아래 탭과 체인 칩이 맡고 여기서는
 * 보여주기만 한다 — 편의점은 고르는 순간 지도로 떠나서, 비교하려고 누르면 화면을 벗어난다.
 */
export function OrderShippingOptionList({
  options,
  isHomeEstimated,
  isRecalculating,
  productNames,
}: OrderShippingOptionListProps) {
  const t = useTranslations();

  if (!options.length) return null;

  const commonReason = getCommonUnavailableReason(options);
  const reasonText = (
    reason: NonNullable<UserOrderShippingOptionQuote["unavailableReason"]>,
    blockedProductItemIds: ReadonlyArray<number>,
  ) => {
    const message = toShippingReasonMessage(
      reason,
      blockedProductItemIds,
      productNames,
    );

    return t(message.key, message.values);
  };

  const toFeeText = ({
    shippingType,
    fee,
  }: UserOrderShippingOptionQuote): string => {
    if (fee === 0) return t("free_shipping");

    const amount = toNTCurrency(fee);

    return shippingType === "HOME" && isHomeEstimated
      ? t("shipping_fee_estimated_amount", { amount })
      : amount;
  };

  return (
    <div
      aria-busy={isRecalculating}
      className={cn(
        "mb-4 rounded-sm border border-black/10 px-4 py-3 transition-opacity",
        isRecalculating && "opacity-40",
      )}
    >
      <p className="text-body-5 text-neutral mb-1">
        {t("domestic_shipping_fee")}
      </p>

      <ul>
        {options.map((option) => (
          <li
            className="text-body-3 py-1.5"
            key={option.cvsChain ?? option.shippingType}
          >
            <div
              className={cn(
                "flex justify-between gap-4",
                !option.isAvailable && "text-black/40",
              )}
            >
              <span>
                {option.cvsChain
                  ? getCvsChainLabel(option.cvsChain)
                  : t("shipping_method_home")}
              </span>
              <span className="text-right tabular-nums">
                {option.isAvailable
                  ? `${t("shipping_box_count", { count: option.boxCount })} · ${toFeeText(option)}`
                  : "-"}
              </span>
            </div>
            {option.unavailableReason && !commonReason && (
              <p className="text-body-5 text-neutral mt-0.5 whitespace-pre-line">
                {reasonText(
                  option.unavailableReason,
                  option.blockedProductItemIds,
                )}
              </p>
            )}
          </li>
        ))}
      </ul>

      {commonReason && (
        <p className="text-body-5 text-neutral mt-1 whitespace-pre-line">
          {reasonText(
            commonReason,
            options.flatMap((option) => option.blockedProductItemIds),
          )}
        </p>
      )}
    </div>
  );
}
