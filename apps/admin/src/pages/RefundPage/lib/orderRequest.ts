import type {
  AdminOrderRequest,
  AdminOrderRequestKind,
  AdminOrderRequestReason,
  AdminOrderRequestStatus,
} from "@shared/services/orderRequest";

export const ORDER_REQUEST_KIND_LABEL: Record<AdminOrderRequestKind, string> = {
  INSTANT_CANCEL: "즉시 취소",
  CANCEL_REVIEW: "취소 확인",
  WITHDRAWAL: "배송 후 철회",
  RETURN: "반품",
  PRODUCT_ISSUE: "상품 문제",
};

export const ORDER_REQUEST_STATUS_LABEL: Record<
  AdminOrderRequestStatus,
  string
> = {
  REQUESTED: "확인 중",
  APPROVED: "승인",
  CLOSED: "종료",
};

export const ORDER_REQUEST_STATUS_BADGE_CLASS: Record<
  AdminOrderRequestStatus,
  string
> = {
  REQUESTED: "bg-pink-100 text-pink-700",
  APPROVED: "bg-green-100 text-green-700",
  CLOSED: "bg-gray-100 text-gray-600",
};

export const ORDER_REQUEST_REASON_LABEL: Record<
  AdminOrderRequestReason,
  string
> = {
  CHANGE_OF_MIND: "마음이 바뀜",
  CHANGE_OPTION: "옵션 변경",
  CHANGE_ADDRESS: "받는 곳 변경",
  CHANGE_PAYMENT: "결제 수단 변경",
  DELIVERY_DELAY: "배송 지연",
  DEFECTIVE: "상품 하자",
  WRONG_ITEM: "다른 상품이 옴",
  DAMAGED: "파손",
  MISSING: "빠진 상품",
  NOT_AS_DESCRIBED: "설명과 다름",
  OTHER: "기타",
};

/** 처리 메모 · 종료 이유 최대 길이 */
export const ORDER_REQUEST_NOTE_MAX = 500;

/**
 * 승인 금액 기본값. 취소 확인(CANCEL_REVIEW)은 지금 다시 계산한 금액을, 없으면 고객에게
 * 안내한 금액을 쓴다. 철회·반품은 둘 다 null 이라 관리자가 물건을 확인한 뒤 정한다.
 */
export const getDefaultRefundAmount = (request: AdminOrderRequest) =>
  request.estimatedRefund?.totalAmount ?? request.refund?.totalAmount ?? null;
