import { describe, expect, it } from "vitest";

import { getPaymentAttemptLabel } from "./payment";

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
