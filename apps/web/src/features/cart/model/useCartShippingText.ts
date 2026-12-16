import { useTranslations } from "next-intl";

import { toNTCurrency } from "@shared/lib/utils";

import {
  SHIPPING_UNAVAILABLE_REASON_KEY,
  useShippingPolicyQuery,
} from "@entities/shipping";

import type { CartShipping } from "../lib/cartShipping";

/** 배송비 상태를 문구로 바꾼다. 데스크톱 요약과 모바일 하단 바가 같은 문구를 쓴다 */
export const useCartShippingText = (shipping: CartShipping) => {
  const t = useTranslations();
  const { data: policy } = useShippingPolicyQuery();
  const isBoxFee = policy?.isBoxFeeEnabled ?? false;

  const getFeeText = () => {
    switch (shipping.status) {
      case "empty":
      case "unavailable":
        return "-";
      case "calculating":
        return t("shipping_calculating");
      case "error":
        return t("please_try_again");
      case "ready":
        return shipping.domesticFee > 0
          ? toNTCurrency(shipping.domesticFee)
          : t("free_shipping");
    }
  };

  return {
    isBoxFee,
    isFree: shipping.status === "ready" && shipping.domesticFee === 0,
    /** 한국배송비. 한국 출고 상품이 없거나 배송비가 정해지지 않았으면 `null` 이고 줄을 숨긴다 */
    koreaFeeText:
      shipping.status === "ready" && shipping.koreaFee > 0
        ? toNTCurrency(shipping.koreaFee)
        : null,
    // 배송지가 아직 없어 본섬 기준으로 계산한 값이다. 이름에서 바로 알 수 있어야 사용자가
    // 이 숫자를 확정 배송비로 읽지 않는다 — 확정은 주문서에서 한다.
    feeLabel: isBoxFee
      ? t("domestic_shipping_fee_estimate")
      : t("cart_shipping_fee_estimate"),
    feeText: getFeeText(),
    /** 보낼 수 없는 이유. 금액 칸에 넣기엔 길어 따로 한 줄로 그린다. 문장 사이 개행이 들어 있다 */
    reasonText:
      shipping.status === "unavailable"
        ? t(SHIPPING_UNAVAILABLE_REASON_KEY[shipping.reason])
        : null,
  };
};
