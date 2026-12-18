import { describe, expect, it } from "vitest";

import type { ShippingUnavailableReason } from "@shared/services/shipping";
import type {
  UserOrderCvsChain,
  UserOrderShippingOptionQuote,
} from "@shared/services/userOrder";

import {
  getCommonUnavailableReason,
  getSelectedBoxCount,
  isCvsChainBlocked,
  isShippingMethodBlocked,
} from "./shippingOptions";

const option = (
  cvsChain: UserOrderCvsChain | null,
  unavailableReason: ShippingUnavailableReason | null = null,
): UserOrderShippingOptionQuote => ({
  shippingType: cvsChain ? "CVS" : "HOME",
  cvsChain,
  isAvailable: !unavailableReason,
  unavailableReason,
  blockedProductItemIds: [],
  boxCount: unavailableReason ? 0 : cvsChain === "FAMI" ? 3 : 2,
  fee: unavailableReason ? 0 : 140,
});

describe("shippingOptions", () => {
  it("편의점 탭은 두 체인이 모두 막혔을 때만 막는다", () => {
    const one = [option(null), option("UNIMART", "OVER_SIZE"), option("FAMI")];
    const both = [
      option(null),
      option("UNIMART", "OVER_SIZE"),
      option("FAMI", "OVER_SIZE"),
    ];

    expect(isShippingMethodBlocked(one, "CVS")).toBe(false);
    expect(isCvsChainBlocked(one, "UNIMART")).toBe(true);
    expect(isCvsChainBlocked(one, "FAMI")).toBe(false);
    expect(isShippingMethodBlocked(both, "CVS")).toBe(true);
    expect(isShippingMethodBlocked(both, "HOME")).toBe(false);
  });

  it("고른 매장만 안 되는 경우에는 탭도 체인도 열어 둔다", () => {
    const options = [
      option(null),
      option("UNIMART", "OVER_SIZE"),
      option("FAMI", "UNSUPPORTED_STORE"),
    ];

    expect(isCvsChainBlocked(options, "FAMI")).toBe(false);
    expect(isShippingMethodBlocked(options, "CVS")).toBe(false);
  });

  it("예전 요금(빈 배열)이면 아무것도 막지 않는다", () => {
    expect(isShippingMethodBlocked([], "HOME")).toBe(false);
    expect(isShippingMethodBlocked([], "CVS")).toBe(false);
    expect(isCvsChainBlocked([], "UNIMART")).toBe(false);
    expect(getSelectedBoxCount([], "HOME", undefined)).toBeNull();
    expect(getCommonUnavailableReason([])).toBeNull();
  });

  it("박스 수는 고른 매장의 체인을 따르고, 매장 전이거나 고를 수 없으면 null", () => {
    const options = [option(null), option("UNIMART"), option("FAMI")];

    expect(getSelectedBoxCount(options, "HOME", undefined)).toBe(2);
    expect(getSelectedBoxCount(options, "CVS", "FAMI")).toBe(3);
    expect(getSelectedBoxCount(options, "CVS", undefined)).toBeNull();
    expect(
      getSelectedBoxCount([option(null, "OVER_SIZE")], "HOME", undefined),
    ).toBeNull();
  });

  it("모든 방법의 이유가 같을 때만 하나로 묶는다", () => {
    expect(
      getCommonUnavailableReason([
        option(null, "MISSING_PRODUCT_INFO"),
        option("UNIMART", "MISSING_PRODUCT_INFO"),
      ]),
    ).toBe("MISSING_PRODUCT_INFO");
    expect(
      getCommonUnavailableReason([option(null), option("FAMI", "OVER_SIZE")]),
    ).toBeNull();
  });
});
