import type { ShippingUnavailableReason } from "@shared/services/shipping";

/** 고른 방법으로 보낼 수 없는 이유의 문구 키. 장바구니와 주문서가 같은 문구를 쓴다 */
export const SHIPPING_UNAVAILABLE_REASON_KEY = {
  MISSING_PRODUCT_INFO: "shipping_reason_missing_info",
  OVER_SIZE: "shipping_reason_over_size",
  OVER_WEIGHT: "shipping_reason_over_weight",
  OVER_AMOUNT: "shipping_reason_over_amount",
  UNSUPPORTED_STORE: "shipping_reason_unsupported_store",
  // 막은 상품의 이름을 모를 때만 쓴다. 알면 아래 PRODUCT_RESTRICTED_NAMED_KEY 로 이름을 넣는다
  PRODUCT_RESTRICTED: "shipping_reason_product_restricted_any",
} as const satisfies Record<ShippingUnavailableReason, string>;

const PRODUCT_RESTRICTED_NAMED_KEY = "shipping_reason_product_restricted";

interface NamedProduct {
  productItemId: number;
  productName: string;
}

/** 응답의 브랜드 묶음에서 상품 아이템 id → 상품명을 찾는 표. 장바구니·주문서 응답 모두 같은 모양이다 */
export const toProductNameMap = (
  groups: ReadonlyArray<{ items: ReadonlyArray<NamedProduct> }>,
): ReadonlyMap<number, string> =>
  new Map(
    groups.flatMap((group) =>
      group.items.map(
        (item) => [item.productItemId, item.productName] as const,
      ),
    ),
  );

export interface ShippingReasonMessage {
  key: string;
  values?: { name: string };
}

/**
 * 보낼 수 없는 이유를 문구 키로. PRODUCT_RESTRICTED 는 막은 상품 이름을 넣어 어느 상품 때문인지
 * 알린다. 이름을 하나도 못 찾으면 이름 없는 문구로 돌아간다.
 */
export const toShippingReasonMessage = (
  reason: ShippingUnavailableReason,
  blockedProductItemIds: ReadonlyArray<number> = [],
  productNames: ReadonlyMap<number, string> = new Map(),
): ShippingReasonMessage => {
  if (reason !== "PRODUCT_RESTRICTED") {
    return { key: SHIPPING_UNAVAILABLE_REASON_KEY[reason] };
  }

  const names = [
    ...new Set(
      blockedProductItemIds.flatMap((id) => productNames.get(id) ?? []),
    ),
  ];

  return names.length > 0
    ? { key: PRODUCT_RESTRICTED_NAMED_KEY, values: { name: names.join(", ") } }
    : { key: SHIPPING_UNAVAILABLE_REASON_KEY.PRODUCT_RESTRICTED };
};
