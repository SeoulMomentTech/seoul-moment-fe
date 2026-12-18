import { useOrderActionMutation } from "@pages/OrderPage/hooks";
import { ORDER_QUERY_KEY } from "@pages/OrderPage/hooks/queryKeys";
import { useAppQuery } from "@shared/hooks/useAppQuery";
import {
  approveAdminOrderRequest,
  type AdminOrderRequestId,
  closeAdminOrderRequest,
  getAdminOrderRequestList,
  type GetAdminOrderRequestListParams,
  type PostAdminOrderRequestApproveRequest,
  type PostAdminOrderRequestCloseRequest,
} from "@shared/services/orderRequest";
import {
  getAdminRefundList,
  type GetAdminRefundListParams,
} from "@shared/services/refund";

/**
 * 환불·접수는 주문에 딸린 작업이라 키를 주문 키 아래에 둔다. 환불·정정 작업은 주문 쪽 뮤테이션이
 * 주문 키 전체를 무효화하므로, 행 버튼이나 주문 드로어에서 처리해도 이 목록이 함께 갱신된다.
 */
export const refundQueryKeys = {
  list: (params?: GetAdminRefundListParams) =>
    [...ORDER_QUERY_KEY, "refund-list", params] as const,
  requestList: (params?: GetAdminOrderRequestListParams) =>
    [...ORDER_QUERY_KEY, "request-list", params] as const,
};

export const useAdminRefundListQuery = (params: GetAdminRefundListParams) =>
  useAppQuery({
    queryKey: refundQueryKeys.list(params),
    queryFn: () => getAdminRefundList(params),
    placeholderData: (previous) => previous,
    toastOnError: true,
  });

export const useAdminOrderRequestListQuery = (
  params: GetAdminOrderRequestListParams,
) =>
  useAppQuery({
    queryKey: refundQueryKeys.requestList(params),
    queryFn: () => getAdminOrderRequestList(params),
    placeholderData: (previous) => previous,
    toastOnError: true,
  });

/** 취소·반품 승인과 환불 (super_admin, 되돌릴 수 없다) */
export const useApproveAdminOrderRequestMutation = () =>
  useOrderActionMutation(
    ({
      requestId,
      payload,
    }: {
      requestId: AdminOrderRequestId;
      payload: PostAdminOrderRequestApproveRequest;
    }) => approveAdminOrderRequest(requestId, payload),
  );

/** 환불 없이 종료 */
export const useCloseAdminOrderRequestMutation = () =>
  useOrderActionMutation(
    ({
      requestId,
      payload,
    }: {
      requestId: AdminOrderRequestId;
      payload: PostAdminOrderRequestCloseRequest;
    }) => closeAdminOrderRequest(requestId, payload),
  );
