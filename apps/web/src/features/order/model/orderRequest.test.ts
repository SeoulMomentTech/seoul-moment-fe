import { describe, expect, it } from "vitest";

import type {
  UserOrderDetailItem,
  UserOrderParcel,
} from "@shared/services/userOrder";

import {
  canRequestCancel,
  canRequestReturn,
  getItemParcelStatuses,
  getRequestStatusKeys,
  getReturnDeadline,
  getReturnReasons,
  toRequestItems,
} from "./orderRequest";

const parcel = (
  boxNo: number,
  statusLabel: string,
  items: UserOrderParcel["items"],
  confirmsAt: string | null = null,
): UserOrderParcel => ({
  parcelId: boxNo,
  boxNo,
  status: "PREPARING",
  statusLabel,
  items,
  confirmsAt,
});

const item = (
  cancelableQuantity: number,
  returnableQuantity: number,
): Pick<UserOrderDetailItem, "cancelableQuantity" | "returnableQuantity"> => ({
  cancelableQuantity,
  returnableQuantity,
});

describe("취소·반품 버튼", () => {
  it("준비 중 상품과 받은 상품이 섞이면 두 버튼이 함께 보인다", () => {
    const items = [item(1, 0), item(0, 1)] as UserOrderDetailItem[];
    expect(canRequestCancel({ items })).toBe(true);
    expect(canRequestReturn({ items })).toBe(true);
  });

  it("신청할 수 있는 수량이 없으면 숨긴다", () => {
    const items = [item(0, 0)] as UserOrderDetailItem[];
    expect(canRequestCancel({ items })).toBe(false);
    expect(canRequestReturn({ items })).toBe(false);
  });
});

describe("getReturnReasons", () => {
  it("기한이 지난 상품은 단순 변심을 뺀다", () => {
    expect(getReturnReasons("PRODUCT_ISSUE")).not.toContain("CHANGE_OF_MIND");
    expect(getReturnReasons("RETURN")).toContain("CHANGE_OF_MIND");
  });
});

describe("getRequestStatusKeys", () => {
  it("접수 직후는 확인 중이다", () => {
    expect(
      getRequestStatusKeys({
        type: "CANCEL",
        status: "REQUESTED",
        refundStatus: null,
      }),
    ).toEqual(["order_request_reviewing"]);
  });

  it("환불이 실패해도 취소는 완료이고 환불 지연으로만 알린다", () => {
    expect(
      getRequestStatusKeys({
        type: "CANCEL",
        status: "APPROVED",
        refundStatus: "FAILED",
      }),
    ).toEqual(["order_cancel_completed", "order_refund_delayed"]);
  });

  it("돌려줄 금액이 없으면 환불 줄 없이 완료만", () => {
    expect(
      getRequestStatusKeys({
        type: "RETURN",
        status: "APPROVED",
        refundStatus: null,
      }),
    ).toEqual(["order_return_completed"]);
  });

  it("종료는 환불 없음이다", () => {
    expect(
      getRequestStatusKeys({
        type: "RETURN",
        status: "CLOSED",
        refundStatus: null,
      }),
    ).toEqual(["order_request_closed"]);
  });
});

describe("getItemParcelStatuses", () => {
  it("두 박스에 나뉜 상품은 상태가 둘 다 보인다", () => {
    expect(
      getItemParcelStatuses(901, [
        parcel(1, "픽업 대기 중", [{ orderItemId: 901, quantity: 1 }]),
        parcel(2, "수령 완료", [
          { orderItemId: 901, quantity: 1 },
          { orderItemId: 902, quantity: 1 },
        ]),
      ]),
    ).toEqual([
      { statusLabel: "픽업 대기 중", quantity: 1 },
      { statusLabel: "수령 완료", quantity: 1 },
    ]);
  });

  it("같은 상태의 박스는 수량을 더하고, 박스에 없으면 빈 배열이다", () => {
    const parcels = [
      parcel(1, "배송 중", [{ orderItemId: 901, quantity: 1 }]),
      parcel(2, "배송 중", [{ orderItemId: 901, quantity: 2 }]),
    ];
    expect(getItemParcelStatuses(901, parcels)).toEqual([
      { statusLabel: "배송 중", quantity: 3 },
    ]);
    expect(getItemParcelStatuses(902, parcels)).toEqual([]);
  });
});

describe("getReturnDeadline", () => {
  it("박스가 없으면 주문의 마감을 쓴다", () => {
    expect(
      getReturnDeadline({ confirmsAt: "2026-12-24T16:00:00Z", parcels: [] }, [
        902,
      ]),
    ).toBe("2026-12-24T16:00:00Z");
  });

  it("고른 상품이 실린 박스 중 가장 이른 마감", () => {
    expect(
      getReturnDeadline(
        {
          confirmsAt: null,
          parcels: [
            parcel(
              1,
              "수령 완료",
              [{ orderItemId: 901, quantity: 1 }],
              "2026-12-20T16:00:00Z",
            ),
            parcel(
              2,
              "수령 완료",
              [{ orderItemId: 902, quantity: 1 }],
              "2026-12-24T16:00:00Z",
            ),
            parcel(3, "수령 완료", [{ orderItemId: 902, quantity: 1 }]),
          ],
        },
        [902],
      ),
    ).toBe("2026-12-24T16:00:00Z");
  });
});

describe("toRequestItems", () => {
  it("수량 0 은 빼고, 상세 사유는 기타일 때만 보낸다", () => {
    expect(
      toRequestItems({
        901: { quantity: 1, reason: "CHANGE_OPTION", reasonDetail: "남김" },
        902: { quantity: 0, reason: null, reasonDetail: "" },
        903: { quantity: 2, reason: "OTHER", reasonDetail: "  색이 달라요 " },
      }),
    ).toEqual([
      {
        orderItemId: 901,
        quantity: 1,
        reason: "CHANGE_OPTION",
        reasonDetail: null,
      },
      {
        orderItemId: 903,
        quantity: 2,
        reason: "OTHER",
        reasonDetail: "색이 달라요",
      },
    ]);
  });
});
