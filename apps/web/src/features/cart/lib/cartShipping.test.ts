import { describe, expect, it } from "vitest";

import type { GetUserCartRes } from "@shared/services/userCart";

import { getCartShipping, getCartTotalAmount } from "./cartShipping";

const preview = (overrides: Partial<GetUserCartRes> = {}) =>
  ({
    totalProductAmount: 3460,
    estimatedShippingFee: 1150,
    koreaShippingFee: 990,
    domesticShippingFee: 160,
    shippingUnavailableReason: null,
    estimatedTotalAmount: 4610,
    ...overrides,
  }) as GetUserCartRes;

const resolve = (params: Partial<Parameters<typeof getCartShipping>[0]>) => {
  const input = { hasSelection: true, isError: false, ...params };
  const shipping = getCartShipping(input);

  return { shipping, total: getCartTotalAmount(shipping, input.preview) };
};

describe("getCartShipping", () => {
  it("응답이 오면 배송비 두 가지와 서버 합계를 쓴다", () => {
    expect(resolve({ preview: preview() })).toEqual({
      shipping: { status: "ready", koreaFee: 990, domesticFee: 160 },
      total: 4610,
    });
  });

  it("고른 상품이 없으면 합계는 0 이다", () => {
    expect(resolve({ hasSelection: false })).toEqual({
      shipping: { status: "empty" },
      total: 0,
    });
  });

  it("첫 응답 전과 실패를 구분하고, 둘 다 합계를 비운다", () => {
    expect(resolve({})).toEqual({
      shipping: { status: "calculating" },
      total: null,
    });
    expect(resolve({ isError: true })).toEqual({
      shipping: { status: "error" },
      total: null,
    });
  });

  // 수량을 바꾼 뒤 다시 묻다 실패하면 직전 금액이 남아 있다. 그 금액은 지금 수량과 맞지 않는다.
  it("다시 계산하다 실패하면 직전 금액을 쓰지 않는다", () => {
    expect(resolve({ preview: preview(), isError: true })).toEqual({
      shipping: { status: "error" },
      total: null,
    });
  });

  // 배송비가 0 으로 와도 무료배송이 아니다
  it("보낼 수 없으면 이유를 알리고 합계를 비운다", () => {
    expect(
      resolve({
        preview: preview({
          koreaShippingFee: 0,
          domesticShippingFee: 0,
          shippingUnavailableReason: "MISSING_PRODUCT_INFO",
        }),
      }),
    ).toEqual({
      shipping: { status: "unavailable", reason: "MISSING_PRODUCT_INFO" },
      total: null,
    });
  });
});
