import { describe, expect, it } from "vitest";

import { hasOpenCancelRequest } from "./cancelRequest";

const requestedAt = "2026-12-14T06:02:11.000Z";

describe("hasOpenCancelRequest", () => {
  it("접수했고 아직 취소되지 않은 주문이면 true", () => {
    expect(
      hasOpenCancelRequest({
        status: "PAID",
        cancellationRequestedAt: requestedAt,
      }),
    ).toBe(true);
  });

  it("취소가 끝난 주문은 접수 시각이 남아 있어도 false", () => {
    expect(
      hasOpenCancelRequest({
        status: "CANCELED",
        cancellationRequestedAt: requestedAt,
      }),
    ).toBe(false);
  });

  it("접수하지 않았으면 false", () => {
    expect(
      hasOpenCancelRequest({ status: "PAID", cancellationRequestedAt: null }),
    ).toBe(false);
  });
});
