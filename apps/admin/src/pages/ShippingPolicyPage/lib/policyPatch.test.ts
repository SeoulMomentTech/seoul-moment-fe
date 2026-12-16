import { describe, expect, it } from "vitest";

import { buildPolicyPatch, type EditablePolicy } from "./policyPatch";

const saved: EditablePolicy = {
  freeShippingThreshold: 1150,
  internationalDiscountEnabled: false,
  boxFeeEnabled: false,
  freeShippingEnabled: false,
  postFees: [
    { maxWeightKg: 5, sameZone: 70, mainIsland: 80, remoteIsland: 100 },
    { maxWeightKg: 10, sameZone: 90, mainIsland: 100, remoteIsland: 125 },
    { maxWeightKg: 15, sameZone: 110, mainIsland: 120, remoteIsland: 150 },
    { maxWeightKg: 20, sameZone: 135, mainIsland: 145, remoteIsland: 180 },
  ],
};

describe("buildPolicyPatch", () => {
  it("바뀐 키만 담는다", () => {
    expect(
      buildPolicyPatch(saved, { ...saved, freeShippingThreshold: 4000 }),
    ).toEqual({ freeShippingThreshold: 4000 });
  });

  it("여러 개가 바뀌면 모두 담는다", () => {
    expect(
      buildPolicyPatch(saved, {
        ...saved,
        internationalDiscountEnabled: true,
        boxFeeEnabled: true,
        freeShippingEnabled: true,
      }),
    ).toEqual({
      internationalDiscountEnabled: true,
      boxFeeEnabled: true,
      freeShippingEnabled: true,
    });
  });

  it("요금 한 칸만 바뀌어도 4줄을 순서대로 모두 담는다", () => {
    const postFees = saved.postFees.map((row) =>
      row.maxWeightKg === 10 ? { ...row, mainIsland: 105 } : row,
    );

    expect(buildPolicyPatch(saved, { ...saved, postFees })).toEqual({
      postFees,
    });
    expect(postFees.map((row) => row.maxWeightKg)).toEqual([5, 10, 15, 20]);
  });

  it("값이 같으면 배열이 새로 만들어져도 빈 객체", () => {
    expect(
      buildPolicyPatch(saved, {
        ...saved,
        postFees: saved.postFees.map((row) => ({ ...row })),
      }),
    ).toEqual({});
  });
});
