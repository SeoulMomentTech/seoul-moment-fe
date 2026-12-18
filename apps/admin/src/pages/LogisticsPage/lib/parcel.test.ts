import type { AdminParcelLogistics } from "@shared/services/logistics";
import { describe, expect, it } from "vitest";

import { canPrint, canRegister, chunk, resolveChannel } from "./parcel";

const parcel = (
  change: Partial<AdminParcelLogistics> = {},
): AdminParcelLogistics =>
  ({
    parcelId: 1,
    goodsAmount: 1000,
    weightG: 300,
    isShippingBlocked: false,
    isConfirmationHeld: false,
    registration: null,
    channels: [
      {
        channel: "UNIMARTC2C",
        isAvailable: false,
        unavailableReason: "CHANNEL_DISABLED",
        compensationLimit: null,
        exceededAmount: 0,
      },
      {
        channel: "UNIMART",
        isAvailable: true,
        unavailableReason: null,
        compensationLimit: 4000,
        exceededAmount: 0,
      },
    ],
    ...change,
  }) as AdminParcelLogistics;

describe("chunk", () => {
  it("크기대로 나누고 마지막 묶음은 남은 만큼이다", () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([], 20)).toEqual([]);
  });
});

describe("canRegister", () => {
  it("발송 금지 박스는 고를 수 없다", () => {
    expect(canRegister(parcel({ isShippingBlocked: true }))).toBe(false);
  });

  it("쓸 수 있는 방식이 없으면 고를 수 없다", () => {
    expect(canRegister(parcel({ channels: [] }))).toBe(false);
  });

  it("쓸 수 있는 방식이 있으면 고를 수 있다", () => {
    expect(canRegister(parcel())).toBe(true);
  });
});

describe("resolveChannel", () => {
  it("고르지 않았으면 쓸 수 있는 첫 방식이다", () => {
    expect(resolveChannel(parcel())?.channel).toBe("UNIMART");
  });

  it("쓸 수 없는 방식을 골랐으면 쓸 수 있는 첫 방식으로 바꾼다", () => {
    expect(resolveChannel(parcel(), "UNIMARTC2C")?.channel).toBe("UNIMART");
  });
});

describe("canPrint", () => {
  const registration = (status: "CREATED" | "REQUESTED") =>
    ({ status }) as AdminParcelLogistics["registration"];

  it("접수된 박스만 출력할 수 있다", () => {
    expect(canPrint(parcel({ registration: registration("CREATED") }))).toBe(
      true,
    );
    expect(canPrint(parcel({ registration: registration("REQUESTED") }))).toBe(
      false,
    );
  });

  it("발송 금지 박스는 접수됐어도 출력할 수 없다", () => {
    expect(
      canPrint(
        parcel({
          isShippingBlocked: true,
          registration: registration("CREATED"),
        }),
      ),
    ).toBe(false);
  });
});
