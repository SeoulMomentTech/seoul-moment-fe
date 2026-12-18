import { describe, expect, it } from "vitest";

import { toProductNameMap, toShippingReasonMessage } from "./unavailableReason";

const names = toProductNameMap([
  {
    items: [
      { productItemId: 207, productName: "립 틴트" },
      { productItemId: 208, productName: "향수" },
    ],
  },
  { items: [{ productItemId: 207, productName: "립 틴트" }] },
]);

describe("toShippingReasonMessage", () => {
  it("상품 탓이 아닌 이유는 이름 없이 그 문구를 쓴다", () => {
    expect(toShippingReasonMessage("OVER_SIZE", [207], names)).toEqual({
      key: "shipping_reason_over_size",
    });
  });

  it("막은 상품 이름을 겹치지 않게 넣는다", () => {
    expect(
      toShippingReasonMessage("PRODUCT_RESTRICTED", [207, 208, 207], names),
    ).toEqual({
      key: "shipping_reason_product_restricted",
      values: { name: "립 틴트, 향수" },
    });
  });

  it("이름을 못 찾으면 이름 없는 문구로 돌아간다", () => {
    expect(toShippingReasonMessage("PRODUCT_RESTRICTED", [999], names)).toEqual(
      { key: "shipping_reason_product_restricted_any" },
    );
  });
});
