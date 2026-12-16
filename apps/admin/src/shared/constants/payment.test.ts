import { describe, expect, it } from "vitest";

import { getMainTradeNo, getPaymentAttemptLabel } from "./payment";

describe("getPaymentAttemptLabel", () => {
  it("다시 결제해 밀려난 시도는 취소가 아니라 다시 결제함으로 적는다", () => {
    expect(
      getPaymentAttemptLabel({ status: "CANCELED", failureCode: "SUPERSEDED" }),
    ).toBe("다시 결제함");
  });

  it("그 밖의 시도는 결제 상태를 적는다", () => {
    expect(
      getPaymentAttemptLabel({ status: "CANCELED", failureCode: null }),
    ).toBe("결제 취소");
    expect(
      getPaymentAttemptLabel({ status: "FAILED", failureCode: "10100058" }),
    ).toBe("결제 실패");
    expect(getPaymentAttemptLabel({ status: "PAID", failureCode: null })).toBe(
      "결제 완료",
    );
  });
});

describe("getMainTradeNo", () => {
  it("결제된 시도가 있으면 순서와 상관없이 그 번호를 쓴다", () => {
    expect(
      getMainTradeNo([
        { status: "PAID", merchantTradeNo: "A" },
        { status: "FAILED", merchantTradeNo: "B" },
      ]),
    ).toBe("A");
  });

  it("결제된 시도가 없으면 가장 최근 시도의 번호를 쓴다", () => {
    expect(
      getMainTradeNo([
        { status: "CANCELED", merchantTradeNo: "A" },
        { status: "WAITING_DEPOSIT", merchantTradeNo: "B" },
      ]),
    ).toBe("B");
  });

  it("시도나 번호가 없으면 null 이다", () => {
    expect(getMainTradeNo([])).toBeNull();
    expect(
      getMainTradeNo([{ status: "PAID", merchantTradeNo: null }]),
    ).toBeNull();
  });
});
