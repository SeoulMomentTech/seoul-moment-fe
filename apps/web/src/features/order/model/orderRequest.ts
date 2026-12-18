import type {
  GetUserOrderDetailRes,
  UserOrderCancelKind,
  UserOrderCancelReason,
  UserOrderParcel,
  UserOrderRequest,
  UserOrderReturnKind,
  UserOrderReturnReason,
} from "@shared/services/userOrder";

/** 상세 사유는 서버 검증과 같다. 기타(OTHER)일 때만 저장된다 */
export const REQUEST_REASON_DETAIL_MAX = 500;

export const REQUEST_REASON_KEY: Record<
  UserOrderCancelReason | UserOrderReturnReason,
  string
> = {
  CHANGE_OF_MIND: "reason_change_of_mind",
  CHANGE_OPTION: "reason_change_option",
  CHANGE_ADDRESS: "reason_change_address",
  CHANGE_PAYMENT: "reason_change_payment",
  DELIVERY_DELAY: "reason_delivery_delay",
  DEFECTIVE: "reason_defective",
  WRONG_ITEM: "reason_wrong_item",
  DAMAGED: "reason_damaged",
  MISSING: "reason_missing",
  NOT_AS_DESCRIBED: "reason_not_as_described",
  OTHER: "reason_other",
};

export const CANCEL_REASONS: ReadonlyArray<UserOrderCancelReason> = [
  "CHANGE_OF_MIND",
  "CHANGE_OPTION",
  "CHANGE_ADDRESS",
  "CHANGE_PAYMENT",
  "DELIVERY_DELAY",
  "OTHER",
];

const RETURN_REASONS: ReadonlyArray<UserOrderReturnReason> = [
  "CHANGE_OF_MIND",
  "DEFECTIVE",
  "WRONG_ITEM",
  "DAMAGED",
  "MISSING",
  "NOT_AS_DESCRIBED",
  "OTHER",
];

/** 기한이 지난 상품(PRODUCT_ISSUE)은 단순 변심으로 반품할 수 없다 — 서버가 409 로 막는다 */
export const getReturnReasons = (
  kind: UserOrderReturnKind | null | undefined,
): ReadonlyArray<UserOrderReturnReason> =>
  kind === "PRODUCT_ISSUE"
    ? RETURN_REASONS.filter((reason) => reason !== "CHANGE_OF_MIND")
    : RETURN_REASONS;

type ActionItems = Pick<GetUserOrderDetailRes, "items">;

/** 버튼은 수량 필드만 본다. 시간이나 배송 단계로 화면이 판단하지 않는다 */
export const canRequestCancel = ({ items }: ActionItems): boolean =>
  items.some((item) => item.cancelableQuantity > 0);

export const canRequestReturn = ({ items }: ActionItems): boolean =>
  items.some((item) => item.returnableQuantity > 0);

/** 취소 창 안내. preview 의 kind 로만 정한다 */
export const CANCEL_HINT_KEY: Record<UserOrderCancelKind, string> = {
  INSTANT_CANCEL: "order_cancel_instant_hint",
  CANCEL_REVIEW: "order_cancel_review_hint",
  WITHDRAWAL: "order_cancel_withdraw_hint",
};

/**
 * 접수 내역 한 줄의 상태 문구 키들. status 를 먼저 보고 refundStatus 를 덧붙인다. 환불이
 * FAILED 여도 취소는 확정이라 "취소 실패"가 아니라 "환불 지연"으로만 알린다
 */
export const getRequestStatusKeys = ({
  type,
  status,
  refundStatus,
}: Pick<UserOrderRequest, "type" | "status" | "refundStatus">): string[] => {
  if (status === "REQUESTED") return ["order_request_reviewing"];
  if (status === "CLOSED") return ["order_request_closed"];

  const done =
    type === "CANCEL" ? "order_cancel_completed" : "order_return_completed";

  switch (refundStatus) {
    case "REQUESTED":
    case "PROCESSING":
      return [done, "order_refund_in_progress"];
    case "COMPLETED":
      return [done, "order_refund_completed"];
    case "FAILED":
      return [done, "order_refund_delayed"];
    default:
      return [done];
  }
};

export interface ItemParcelStatus {
  quantity: number;
  statusLabel: string;
}

/**
 * 상품이 실린 박스들의 상태. 한 상품이 여러 박스에 나뉘면 박스마다 한 줄이고, 같은 상태끼리는
 * 수량을 더한다. 박스에 아직 없는 상품이면 빈 배열이다
 */
export const getItemParcelStatuses = (
  orderItemId: number,
  parcels: ReadonlyArray<UserOrderParcel>,
): ItemParcelStatus[] => {
  const byLabel = new Map<string, number>();

  for (const parcel of parcels) {
    for (const item of parcel.items) {
      if (item.orderItemId !== orderItemId) continue;
      byLabel.set(
        parcel.statusLabel,
        (byLabel.get(parcel.statusLabel) ?? 0) + item.quantity,
      );
    }
  }

  return [...byLabel].map(([statusLabel, quantity]) => ({
    statusLabel,
    quantity,
  }));
};

/**
 * 기한 안 반품 마감. 박스가 있으면 고를 수 있는 상품이 실린 박스 중 가장 이른 마감, 없으면 주문의
 * confirmsAt 이다. 모르면 null 이고 마감 줄을 숨긴다
 */
export const getReturnDeadline = (
  order: Pick<GetUserOrderDetailRes, "confirmsAt" | "parcels">,
  orderItemIds: ReadonlyArray<number>,
): string | null => {
  if (order.parcels.length === 0) return order.confirmsAt ?? null;

  const deadlines = order.parcels
    .filter((parcel) =>
      parcel.items.some((item) => orderItemIds.includes(item.orderItemId)),
    )
    .flatMap((parcel) => (parcel.confirmsAt ? [parcel.confirmsAt] : []))
    .sort();

  return deadlines[0] ?? null;
};

/** 창에서 고른 상품 한 줄 */
export interface RequestSelection<Reason extends string> {
  quantity: number;
  reason: Reason | null;
  reasonDetail: string;
}

/**
 * 고른 상품을 신청 본문으로. 수량이 0 이면 빼고, 상세 사유는 기타일 때만 보낸다 — 다른 사유와
 * 함께 보내면 서버가 저장하지 않는다
 */
export const toRequestItems = <Reason extends string>(
  selection: Readonly<Record<number, RequestSelection<Reason>>>,
) =>
  Object.entries(selection)
    .filter(([, value]) => value.quantity > 0)
    .map(([orderItemId, value]) => ({
      orderItemId: Number(orderItemId),
      quantity: value.quantity,
      reason: value.reason,
      reasonDetail:
        value.reason === "OTHER" && value.reasonDetail.trim()
          ? value.reasonDetail.trim()
          : null,
    }));
