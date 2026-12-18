import type { ShippingUnavailableReason } from "@shared/services/shipping";
import type { GetUserCartRes } from "@shared/services/userCart";

import {
  toProductNameMap,
  toShippingReasonMessage,
  type ShippingReasonMessage,
} from "@entities/shipping";

/**
 * 장바구니 요약에 그릴 배송비 상태.
 * 무게·박스 수로 정해져 화면에서 추정할 수 없다. 서버 응답이 없으면 없는 이유를 구분해 보여준다.
 */
export type CartShipping =
  | { status: "empty" }
  | { status: "calculating" }
  | { status: "error" }
  | {
      status: "unavailable";
      reason: ShippingUnavailableReason;
      /** 보여줄 문구. 상품 탓이면 막은 상품 이름이 들어 있다 */
      message: ShippingReasonMessage;
    }
  | { status: "ready"; koreaFee: number; domesticFee: number };

interface CartShippingParams {
  hasSelection: boolean;
  preview?: GetUserCartRes;
  isError: boolean;
}

export const getCartShipping = ({
  hasSelection,
  preview,
  isError,
}: CartShippingParams): CartShipping => {
  if (!hasSelection) return { status: "empty" };
  if (isError) return { status: "error" };
  if (!preview) return { status: "calculating" };
  if (preview.shippingUnavailableReason) {
    return {
      status: "unavailable",
      reason: preview.shippingUnavailableReason,
      message: toShippingReasonMessage(
        preview.shippingUnavailableReason,
        preview.shippingUnavailableProductItemIds,
        toProductNameMap(preview.brandGroups),
      ),
    };
  }

  return {
    status: "ready",
    koreaFee: preview.koreaShippingFee,
    domesticFee: preview.domesticShippingFee,
  };
};

/** 예상 결제 금액. 배송비가 정해지지 않았으면 `null` — 배송비를 뺀 금액을 합계로 읽히게 두지 않는다 */
export const getCartTotalAmount = (
  shipping: CartShipping,
  preview?: GetUserCartRes,
): number | null => {
  if (shipping.status === "empty") return 0;

  return shipping.status === "ready" && preview
    ? preview.estimatedTotalAmount
    : null;
};

/**
 * 주문서로 보내도 주문할 수 없는 상태인지.
 *
 * 출고 정보가 없는 상품은 어떤 방법으로도 배송비를 계산할 수 없다. 크기·무게·금액 초과는 막지
 * 않는다 — 장바구니는 주소배송 기준이라 주문서에서 다른 방법을 고르면 보낼 수 있을지도 모른다.
 */
export const isCartOrderBlocked = (shipping: CartShipping): boolean =>
  shipping.status === "unavailable" &&
  shipping.reason === "MISSING_PRODUCT_INFO";
