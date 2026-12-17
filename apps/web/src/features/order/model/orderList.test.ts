import { describe, expect, it } from "vitest";

import { showsDeliveryProgress } from "./orderList";

describe("showsDeliveryProgress", () => {
  it("결제 완료 주문만 배송 진행바를 그린다", () => {
    expect(showsDeliveryProgress("PAID")).toBe(true);
  });

  it("취소·환불 대상·입금 대기는 배지로만 보여준다", () => {
    expect(showsDeliveryProgress("CANCELED")).toBe(false);
    expect(showsDeliveryProgress("FAILED")).toBe(false);
    expect(showsDeliveryProgress("PAYMENT_WAITING")).toBe(false);
  });
});
