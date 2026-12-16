import type { AdminMemberOrderListItem } from "@shared/services/member";

/**
 * 취소 요청은 주문 status 와 따로 간다. 취소가 끝난 주문에도 접수 시각이 남아 있어서
 * CANCELED 는 빼야 처리할 요청만 남는다.
 */
export const hasOpenCancelRequest = ({
  status,
  cancellationRequestedAt,
}: Pick<AdminMemberOrderListItem, "status" | "cancellationRequestedAt">) =>
  Boolean(cancellationRequestedAt) && status !== "CANCELED";
