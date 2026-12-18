import { type AdminOrderId } from "./order";
import { type AdminRefundStatus } from "./refund";
import { type ApiResponse, type SortDirection } from "./types";

import { fetcher } from ".";

/** super_admin 전용 API 의 403 은 권한 부족이라 로그아웃하지 않는다 */
const SUPER_ADMIN_ONLY = { skipForbiddenLogout: true } as const;

export type AdminOrderRequestId = Branded<number, "AdminOrderRequestId">;

/** CANCEL 취소(CN) / RETURN 반품(RF) */
export type AdminOrderRequestType = "CANCEL" | "RETURN";

/**
 * INSTANT_CANCEL 즉시 취소 / CANCEL_REVIEW 취소 확인 / WITHDRAWAL 계약 철회 /
 * RETURN 기한 안 반품 / PRODUCT_ISSUE 기한 뒤 상품 문제
 */
export type AdminOrderRequestKind =
  | "INSTANT_CANCEL"
  | "CANCEL_REVIEW"
  | "WITHDRAWAL"
  | "RETURN"
  | "PRODUCT_ISSUE";

/** REQUESTED 확인 중 / APPROVED 승인 (환불 진행은 refundStatus) / CLOSED 환불 없이 종료 */
export type AdminOrderRequestStatus = "REQUESTED" | "APPROVED" | "CLOSED";

export type AdminOrderRequestReason =
  | "CHANGE_OF_MIND"
  | "CHANGE_OPTION"
  | "CHANGE_ADDRESS"
  | "CHANGE_PAYMENT"
  | "DELIVERY_DELAY"
  | "DEFECTIVE"
  | "WRONG_ITEM"
  | "DAMAGED"
  | "MISSING"
  | "NOT_AS_DESCRIBED"
  | "OTHER";

/** 환불 금액 내역 NT$ */
export interface AdminOrderRequestRefund {
  productAmount: number;
  /** 한국배송비 */
  koreaShippingFee: number;
  /** 대만 국내 배송비 */
  domesticShippingFee: number;
  totalAmount: number;
}

export interface AdminOrderRequestItem {
  orderItemId: number;
  quantity: number;
  reason: AdminOrderRequestReason | null;
  reasonDetail: string | null;
  /** 반품 기한이 지난 뒤 접수한 상품인지 */
  isOverdue: boolean;
}

/** 주문 상세(order.requests)에 실리는 접수 한 건 */
export interface AdminOrderRequestSummary {
  requestId: AdminOrderRequestId;
  /** 접수번호. 취소는 CN, 반품은 RF 로 시작한다 */
  requestNumber: string;
  type: AdminOrderRequestType;
  kind: AdminOrderRequestKind;
  status: AdminOrderRequestStatus;
  requestedAt: string;
  /** 승인·종료 시각 */
  handledAt: string | null;
  /**
   * REQUESTED 면 접수 때 안내한 예상액, APPROVED 면 확정액.
   * 금액이 아직 정해지지 않았거나(철회·반품) CLOSED 면 null
   */
  refund: AdminOrderRequestRefund | null;
  /** 이 접수로 시작된 환불의 상태. 승인 전이거나 돌려줄 금액이 0이면 null */
  refundStatus: AdminRefundStatus | null;
  items: AdminOrderRequestItem[];
}

export interface AdminOrderRequestListItemProduct
  extends AdminOrderRequestItem {
  productName: string | null;
  optionText: string | null;
  imageUrl: string | null;
}

/** 취소·반품 접수 목록 한 줄 */
export interface AdminOrderRequest
  extends Omit<AdminOrderRequestSummary, "items"> {
  items: AdminOrderRequestListItemProduct[];
  orderId: AdminOrderId;
  orderNumber: string;
  recipientName: string | null;
  /** 지금 다시 계산한 예상 환불액. CANCEL_REVIEW 이고 아직 처리 전일 때만 있다 */
  estimatedRefund: AdminOrderRequestRefund | null;
  adminNote: string | null;
  /** 처리한 관리자 ID. 즉시 취소거나 처리 전이면 null */
  handledByAdminId: number | null;
}

export interface GetAdminOrderRequestListParams {
  page?: number;
  count?: number;
  search?: string;
  sort?: SortDirection;
  type?: AdminOrderRequestType;
  /** 처리할 것은 REQUESTED 다 */
  status?: AdminOrderRequestStatus;
}

export interface GetAdminOrderRequestListResponse {
  total: number;
  list: AdminOrderRequest[];
}

export interface PostAdminOrderRequestApproveRequest {
  /** 돌려줄 금액 NT$ (0 이상). 0 이면 환불 없이 수량만 확정한다. 환불 가능 금액을 넘으면 400 */
  refundAmount: number;
  /** 처리 메모 (500자). 고객에게 보이지 않는다 */
  note?: string | null;
}

export interface PostAdminOrderRequestCloseRequest {
  /** 환불 없이 끝낸 이유 (500자). 고객에게 보이지 않는다 */
  note: string;
}

/**
 * @description 취소(CN)·반품(RF) 접수 목록. 즉시 취소는 이미 APPROVED 로 나온다
 * Swagger: AdminOrderRequestController_getAdminOrderRequests
 */
export const getAdminOrderRequestList = (
  params?: GetAdminOrderRequestListParams,
) =>
  fetcher.get<ApiResponse<GetAdminOrderRequestListResponse>>(
    "/admin/order/request",
    { params },
  );

/**
 * @description 취소·반품 승인과 환불 (super_admin 전용, 되돌릴 수 없다). 환불이 실패해도
 * 승인은 그대로다 — refundStatus 를 보고 환불을 다시 시도하거나 완료를 입력한다
 * Swagger: AdminOrderRequestController_postAdminOrderRequestApprove
 */
export const approveAdminOrderRequest = (
  requestId: AdminOrderRequestId,
  payload: PostAdminOrderRequestApproveRequest,
) =>
  fetcher.post<ApiResponse<AdminOrderRequest>>(
    `/admin/order/request/${requestId}/approve`,
    payload,
    SUPER_ADMIN_ONLY,
  );

/**
 * @description 취소·반품 접수를 환불 없이 종료. 접수 수량이 풀려 배송·구매확정이 다시 진행된다
 * Swagger: AdminOrderRequestController_postAdminOrderRequestClose
 */
export const closeAdminOrderRequest = (
  requestId: AdminOrderRequestId,
  payload: PostAdminOrderRequestCloseRequest,
) =>
  fetcher.post<ApiResponse<AdminOrderRequest>>(
    `/admin/order/request/${requestId}/close`,
    payload,
  );
