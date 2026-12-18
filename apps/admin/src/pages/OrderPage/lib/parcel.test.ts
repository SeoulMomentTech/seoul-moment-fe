import type {
  AdminOrderCustomerDetail,
  AdminOrderItem,
  AdminOrderParcel,
} from "@shared/services/order";
import { describe, expect, it } from "vitest";

import { buildCvsMapUrl, getUnpackedItems, toCvsChain } from "./parcel";

const item = (
  orderItemId: number,
  quantity: number,
  canceledQuantity = 0,
): AdminOrderItem =>
  ({ orderItemId, quantity, canceledQuantity }) as AdminOrderItem;

const parcel = (items: AdminOrderParcel["items"]): AdminOrderParcel =>
  ({ items }) as AdminOrderParcel;

const order = (
  items: AdminOrderItem[],
  parcels: AdminOrderParcel[] = [],
): Pick<AdminOrderCustomerDetail, "items" | "parcels"> => ({ items, parcels });

describe("getUnpackedItems", () => {
  it("주문 수량에서 취소 수량과 모든 박스에 담은 수량을 뺀다", () => {
    expect(
      getUnpackedItems(
        order(
          [item(901, 3, 1), item(902, 1)],
          [
            parcel([{ orderItemId: 901, quantity: 1 }]),
            parcel([{ orderItemId: 902, quantity: 1 }]),
          ],
        ),
      ),
    ).toEqual([{ orderItemId: 901, quantity: 1 }]);
  });

  it("다 담았거나 다 취소한 상품은 빠진다", () => {
    expect(getUnpackedItems(order([item(901, 2, 2)]))).toEqual([]);
  });
});

describe("toCvsChain", () => {
  it("매장 종류를 전자지도 체인으로 바꾼다", () => {
    expect(toCvsChain("UNIMARTC2C")).toBe("UNIMART");
    expect(toCvsChain("FAMI")).toBe("FAMI");
    expect(toCvsChain("HILIFEC2C")).toBe("HILIFE");
    expect(toCvsChain("OKMARTC2C")).toBeNull();
  });
});

describe("buildCvsMapUrl", () => {
  it("API 주소 끝의 / 와 상관없이 같은 주소를 만든다", () => {
    const returnUrl = "http://localhost:5173/orders?cvsOrderId=481";
    const expected = `https://api.test/logistics/cvs/map?chain=UNIMART&returnUrl=${encodeURIComponent(returnUrl)}`;
    expect(
      buildCvsMapUrl({
        apiBaseUrl: "https://api.test",
        chain: "UNIMART",
        returnUrl,
      }),
    ).toBe(expected);
    expect(
      buildCvsMapUrl({
        apiBaseUrl: "https://api.test/",
        chain: "UNIMART",
        returnUrl,
      }),
    ).toBe(expected);
  });
});
