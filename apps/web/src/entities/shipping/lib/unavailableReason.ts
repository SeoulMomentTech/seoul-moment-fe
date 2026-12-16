import type { ShippingUnavailableReason } from "@shared/services/shipping";

/** 고른 방법으로 보낼 수 없는 이유의 문구 키. 장바구니와 주문서가 같은 문구를 쓴다 */
export const SHIPPING_UNAVAILABLE_REASON_KEY = {
  MISSING_PRODUCT_INFO: "shipping_reason_missing_info",
  OVER_SIZE: "shipping_reason_over_size",
  OVER_WEIGHT: "shipping_reason_over_weight",
  OVER_AMOUNT: "shipping_reason_over_amount",
  UNSUPPORTED_STORE: "shipping_reason_unsupported_store",
} as const satisfies Record<ShippingUnavailableReason, string>;
