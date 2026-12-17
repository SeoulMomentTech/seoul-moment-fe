"use client";

import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";
import { toNTCurrency } from "@shared/lib/utils";
import type { ShippingUnavailableReason } from "@shared/services/shipping";

import { SHIPPING_UNAVAILABLE_REASON_KEY } from "@entities/shipping";

export interface OrderAmountValues {
  productAmount: number;
  /** 박스 단위 새 요금인지. 배송비 줄 이름과 박스 수 표기가 달라진다 */
  isBoxFee?: boolean;
  /** 한국배송비. 0 이면 행을 그리지 않는다 */
  koreaShippingFee?: number;
  /** 새 요금의 박스 수. 정해지지 않았으면 `null` */
  boxCount?: number | null;
  /** 보낼 수 없는 이유. 있으면 배송비 자리에 이유를 적는다 */
  unavailableReason?: ShippingUnavailableReason | null;
  /** 확정 (대만 국내) 배송비. 배송지가 정해지기 전에는 `null` — 0(무료)과 구분해야 한다 */
  shippingFee: number | null;
  /** 배송비가 정해진 근거 표기 (예: `臺北市 信義區 · 본섬`). 미확정이면 `null` */
  regionLabel: string | null;
  /** 국제배송비 지원 할인액. 0 이면 행을 그리지 않는다 */
  discount?: number;
  /** 최종 금액. 배송비가 미확정이면 뺀 금액이고, 보낼 수 없으면 `null` 이다 */
  totalAmount: number | null;
  /**
   * 주소를 바꿔 금액을 다시 묻는 중. 지금 보이는 배송비·합계는 직전 주소 기준이라
   * 확정된 값처럼 읽히면 안 된다.
   */
  isRecalculating?: boolean;
}

/**
 * 금액 행들. 데스크톱 sticky 패널과 모바일 본문 섹션이 같은 표를 쓴다.
 *
 * 배송비는 `null`(미확정)·`0`(무료)·양수를 모두 다르게 쓴다 — 미확정을 0 으로 그리면
 * 주소를 넣기 전인데 무료배송처럼 읽힌다.
 */
export function OrderAmountRows({
  productAmount,
  isBoxFee = false,
  koreaShippingFee = 0,
  boxCount = null,
  unavailableReason = null,
  shippingFee,
  regionLabel,
  discount = 0,
  totalAmount,
  isRecalculating = false,
}: OrderAmountValues) {
  const t = useTranslations();

  const shippingLabel = !isBoxFee
    ? t("shipping_fee")
    : boxCount
      ? `${t("domestic_shipping_fee")} (${t("shipping_box_count", { count: boxCount })})`
      : t("domestic_shipping_fee");

  const getShippingText = () => {
    if (unavailableReason) return "-";
    if (shippingFee == null) return t("shipping_fee_pending");

    return shippingFee > 0 ? toNTCurrency(shippingFee) : t("free_shipping");
  };

  return (
    <>
      <div className="text-body-3 flex justify-between gap-4 py-1.5">
        <span>{t("total_product_amount")}</span>
        <span className="tabular-nums">{toNTCurrency(productAmount)}</span>
      </div>

      {koreaShippingFee > 0 && (
        <div className="text-body-3 flex justify-between gap-4 py-1.5">
          <span>{t("korea_shipping_fee")}</span>
          <span
            aria-busy={isRecalculating}
            className={cn(
              "tabular-nums transition-opacity",
              isRecalculating && "opacity-40",
            )}
          >
            {toNTCurrency(koreaShippingFee)}
          </span>
        </div>
      )}

      <div className="text-body-3 flex justify-between gap-4 py-1.5">
        <span>{shippingLabel}</span>
        <span
          aria-busy={isRecalculating}
          className={cn(
            "tabular-nums transition-opacity",
            shippingFee == null && "text-neutral",
            isRecalculating && "opacity-40",
          )}
        >
          {getShippingText()}
        </span>
      </div>

      {/* 크기 클래스는 cn 밖에 둔다 — 안에서는 색 클래스와 충돌로 보고 지워진다 */}
      {unavailableReason && (
        <p
          className={`text-body-5 ${cn(
            "text-danger whitespace-pre-line py-0.5 transition-opacity",
            isRecalculating && "opacity-40",
          )}`}
        >
          {t(SHIPPING_UNAVAILABLE_REASON_KEY[unavailableReason])}
        </p>
      )}

      {regionLabel && (
        <p
          className={`text-body-5 ${cn(
            "text-neutral py-0.5 pl-2.5 transition-opacity",
            isRecalculating && "opacity-40",
          )}`}
        >
          {regionLabel}
        </p>
      )}

      {discount > 0 && (
        <div className="text-body-3 flex justify-between gap-4 py-1.5">
          <span>{t("international_shipping_discount")}</span>
          <span
            aria-busy={isRecalculating}
            className={cn(
              "text-brand font-semibold tabular-nums transition-opacity",
              isRecalculating && "opacity-40",
            )}
          >
            -{toNTCurrency(discount)}
          </span>
        </div>
      )}

      <hr className="my-4 border-0 border-t border-black/10" />

      <div className="flex items-baseline justify-between gap-4">
        <span className="text-body-3 font-semibold">
          {t("final_payment_amount")}
        </span>
        <span
          aria-busy={isRecalculating}
          className={cn(
            "text-title-3 max-sm:text-title-4 font-bold tabular-nums tracking-[-0.03em] transition-opacity",
            isRecalculating && "opacity-40",
          )}
        >
          {totalAmount == null ? "-" : toNTCurrency(totalAmount)}
        </span>
      </div>
    </>
  );
}
