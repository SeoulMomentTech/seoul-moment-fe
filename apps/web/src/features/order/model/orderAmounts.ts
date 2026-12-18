import type { PostUserOrderPreviewRes } from "@shared/services/userOrder";

import { toProductNameMap, toShippingReasonMessage } from "@entities/shipping";

/**
 * 미리보기 응답을 주문서 금액 줄로 바꾼다. 배송비는 서버만 계산한다 — 여기서는 확정되지 않은
 * 값을 가려낼 뿐이다.
 *
 * 주소(또는 매장)가 없으면 대만 국내 배송비는 본섬 기준 예상값이라 줄에는 미확정으로 두고
 * 합계에서도 뺀다. 한국배송비는 주소와 무관해 이때도 확정이다. 보낼 수 없는 방법이면 배송비가
 * 정해지지 않은 것이라 합계를 `null` 로 둔다.
 */
export const toOrderAmounts = (preview: PostUserOrderPreviewRes) => {
  const base = {
    productAmount: preview.totalProductAmount,
    discount: preview.internationalDiscount,
    /** 박스 단위 새 요금인지. 꺼져 있으면 비교 목록이 빈 배열로 온다 */
    isBoxFee: preview.shippingOptions.length > 0,
    unavailableMessage: preview.shippingUnavailableReason
      ? toShippingReasonMessage(
          preview.shippingUnavailableReason,
          preview.shippingUnavailableProductItemIds,
          toProductNameMap(preview.brandGroups),
        )
      : null,
  };

  if (preview.shippingUnavailableReason) {
    return {
      ...base,
      koreaShippingFee: 0,
      shippingFee: null,
      totalAmount: null,
    };
  }

  return {
    ...base,
    koreaShippingFee: preview.koreaShippingFee,
    shippingFee: preview.isShippingEstimated
      ? null
      : preview.domesticShippingFee,
    totalAmount: preview.isShippingEstimated
      ? preview.totalAmount - preview.domesticShippingFee
      : preview.totalAmount,
  };
};
