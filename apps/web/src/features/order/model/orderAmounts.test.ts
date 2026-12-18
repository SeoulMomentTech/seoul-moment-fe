import { describe, expect, it } from "vitest";

import type { PostUserOrderPreviewRes } from "@shared/services/userOrder";

import { toOrderAmounts } from "./orderAmounts";

const boxOption = {
  shippingType: "HOME" as const,
  cvsChain: null,
  isAvailable: true,
  unavailableReason: null,
  blockedProductItemIds: [],
  boxCount: 2,
  fee: 140,
};

const preview = (
  overrides: Partial<PostUserOrderPreviewRes> = {},
): PostUserOrderPreviewRes => ({
  brandGroups: [],
  totalProductAmount: 3460,
  shippingFee: 1130,
  koreaShippingFee: 990,
  domesticShippingFee: 140,
  shippingUnavailableReason: null,
  shippingUnavailableProductItemIds: [],
  shippingOptions: [boxOption],
  isRemoteIsland: false,
  isShippingEstimated: false,
  freeShippingThreshold: 0,
  amountToFreeShipping: 0,
  internationalDiscount: 0,
  nextDiscountThreshold: null,
  nextDiscountAmount: null,
  amountToNextDiscount: 0,
  totalAmount: 4590,
  ...overrides,
});

describe("toOrderAmounts", () => {
  it("확정이면 두 배송비와 서버 합계를 그대로 쓴다", () => {
    expect(toOrderAmounts(preview())).toMatchObject({
      isBoxFee: true,
      koreaShippingFee: 990,
      shippingFee: 140,
      totalAmount: 4590,
    });
  });

  it("주소 전이면 국내 배송비만 미확정이고 보이는 줄의 합이 합계와 같다", () => {
    const amounts = toOrderAmounts(
      preview({
        isShippingEstimated: true,
        internationalDiscount: 100,
        totalAmount: 4490,
      }),
    );

    expect(amounts.shippingFee).toBeNull();
    expect(amounts.koreaShippingFee).toBe(990);
    expect(amounts.totalAmount).toBe(
      amounts.productAmount + amounts.koreaShippingFee - amounts.discount,
    );
  });

  it("보낼 수 없으면 한국배송비를 숨기고 합계를 비운다", () => {
    expect(
      toOrderAmounts(
        preview({
          shippingUnavailableReason: "MISSING_PRODUCT_INFO",
          shippingFee: 0,
          domesticShippingFee: 0,
          totalAmount: 3460,
        }),
      ),
    ).toMatchObject({
      koreaShippingFee: 0,
      shippingFee: null,
      totalAmount: null,
      unavailableMessage: { key: "shipping_reason_missing_info" },
    });
  });

  it("비교 목록이 비어 있으면 예전 요금이다", () => {
    expect(
      toOrderAmounts(
        preview({
          shippingOptions: [],
          koreaShippingFee: 0,
          domesticShippingFee: 60,
          shippingFee: 60,
          totalAmount: 3520,
        }),
      ),
    ).toMatchObject({ isBoxFee: false, shippingFee: 60, totalAmount: 3520 });
  });
});
