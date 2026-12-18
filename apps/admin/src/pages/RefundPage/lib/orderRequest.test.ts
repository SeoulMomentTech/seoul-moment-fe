import type { AdminOrderRequest } from "@shared/services/orderRequest";
import { describe, expect, it } from "vitest";

import { getDefaultRefundAmount } from "./orderRequest";

const breakdown = (totalAmount: number) => ({
  productAmount: totalAmount,
  koreaShippingFee: 0,
  domesticShippingFee: 0,
  totalAmount,
});

const request = (change: Partial<AdminOrderRequest>): AdminOrderRequest =>
  ({
    refund: null,
    estimatedRefund: null,
    ...change,
  }) as AdminOrderRequest;

describe("getDefaultRefundAmount", () => {
  it("지금 다시 계산한 금액을 먼저 쓴다", () => {
    expect(
      getDefaultRefundAmount(
        request({ refund: breakdown(1280), estimatedRefund: breakdown(1200) }),
      ),
    ).toBe(1200);
  });

  it("다시 계산한 금액이 없으면 안내한 금액을 쓴다", () => {
    expect(getDefaultRefundAmount(request({ refund: breakdown(1280) }))).toBe(
      1280,
    );
  });

  it("철회·반품처럼 둘 다 없으면 null 이다", () => {
    expect(getDefaultRefundAmount(request({}))).toBeNull();
  });
});
