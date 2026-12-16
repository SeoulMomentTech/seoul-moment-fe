import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";

import type { GetShippingPolicyRes } from "@shared/services/shipping";

import { getShippingFeeLines } from "./shippingFeeLines";

const messages = {
  amount_from: "{amount}부터",
  free_shipping_over: "{amount} 이상 무료배송",
  remote_island: "외섬",
  shipping_route_korea_taiwan: "한국 → 대만",
  shipping_route_within_taiwan: "대만 국내",
};

const t = createTranslator({ locale: "ko", messages }) as Parameters<
  typeof getShippingFeeLines
>[0]["t"];

const policy = (
  overrides: Partial<GetShippingPolicyRes> = {},
): GetShippingPolicyRes => ({
  baseFee: 80,
  remoteIslandFee: 100,
  remoteIslandPromotion: false,
  freeShippingThreshold: 0,
  isBoxFeeEnabled: true,
  cvsBoxFee: 70,
  koreaBaseFee: 990,
  ...overrides,
});

describe("getShippingFeeLines", () => {
  it("새 요금에서 한국 출고면 구간별로 최저 금액을 한 줄씩 적는다", () => {
    expect(
      getShippingFeeLines({ policy: policy(), isOverseas: true, t }),
    ).toEqual([
      { label: "한국 → 대만", text: "NT$990부터" },
      { label: "대만 국내", text: "NT$70부터" },
    ]);
  });

  it("새 요금에서 한국 출고가 아니면 대만 국내만 적고 외섬 금액은 뺀다", () => {
    expect(
      getShippingFeeLines({
        policy: policy({ baseFee: 60 }),
        isOverseas: false,
        t,
      }),
    ).toEqual([{ label: "대만 국내", text: "NT$60부터" }]);
  });

  it("새 요금에서도 무료배송 기준이 있으면 마지막 줄에 적는다", () => {
    expect(
      getShippingFeeLines({
        policy: policy({ freeShippingThreshold: 1150 }),
        isOverseas: false,
        t,
      }).at(-1),
    ).toEqual({ text: "NT$1,150 이상 무료배송" });
  });

  it("새 요금이 꺼져 있으면 한국 출고여도 예전처럼 한 줄이다", () => {
    expect(
      getShippingFeeLines({
        policy: policy({ isBoxFeeEnabled: false, freeShippingThreshold: 1150 }),
        isOverseas: true,
        t,
      }),
    ).toEqual([{ text: "NT$80 (외섬 NT$100) / NT$1,150 이상 무료배송" }]);
  });

  it("새 필드가 없는 응답(운영 API 배포 전)도 예전 문구로 나온다", () => {
    const old = {
      baseFee: 80,
      remoteIslandFee: 100,
      remoteIslandPromotion: true,
      freeShippingThreshold: 0,
    };

    expect(
      getShippingFeeLines({
        policy: old as GetShippingPolicyRes,
        isOverseas: false,
        t,
      }),
    ).toEqual([{ text: "NT$80" }]);
  });
});
