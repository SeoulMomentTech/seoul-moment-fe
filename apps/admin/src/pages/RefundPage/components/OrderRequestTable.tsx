import { Inbox } from "lucide-react";

import {
  REFUND_STATUS_BADGE_CLASS,
  REFUND_STATUS_LABEL,
} from "@pages/OrderPage/constants";
import { formatTaipeiDateTime } from "@pages/OrderPage/lib/taipeiDate";
import { CompactButton } from "@shared/components/compact-form";
import type { AdminOrderRequest } from "@shared/services/orderRequest";
import { EMPTY_VALUE, formatCurrency } from "@shared/utils/format";

import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from "@seoul-moment/ui";

import {
  getDefaultRefundAmount,
  ORDER_REQUEST_KIND_LABEL,
  ORDER_REQUEST_REASON_LABEL,
  ORDER_REQUEST_STATUS_BADGE_CLASS,
  ORDER_REQUEST_STATUS_LABEL,
} from "../lib/orderRequest";

const SKELETON_ROW_KEYS = ["row-1", "row-2", "row-3", "row-4", "row-5"];
const COLUMN_COUNT = 7;

const CELL_CLASS = "px-4 py-3 align-top";
const HEAD_CLASS = "px-4 text-xs font-medium text-gray-500";
const BADGE_CLASS = "inline-flex rounded px-1.5 py-0.5 text-xs font-medium";

export type OrderRequestAction = "approve" | "close";

interface OrderRequestTableProps {
  requests: AdminOrderRequest[];
  isLoading: boolean;
  isFetching: boolean;
  hasActiveFilters: boolean;
  selectedOrderId: number | null;
  onOpenDetail(request: AdminOrderRequest): void;
  onAction(request: AdminOrderRequest, action: OrderRequestAction): void;
}

/** 금액 칸. 확인 중이면 승인 기본값, 승인했으면 확정액을 보여준다 */
function RefundAmountCell({ request }: { request: AdminOrderRequest }) {
  if (request.status === "CLOSED") {
    return <span className="text-gray-400">{EMPTY_VALUE}</span>;
  }

  const amount =
    request.status === "REQUESTED"
      ? getDefaultRefundAmount(request)
      : (request.refund?.totalAmount ?? null);

  return (
    <>
      {amount === null ? (
        <span className="text-gray-500">직접 입력</span>
      ) : (
        <span className="font-medium text-gray-900">
          {formatCurrency(amount)}
        </span>
      )}
      {request.refundStatus && (
        <span
          className={cn(
            BADGE_CLASS,
            "mt-1 block w-fit",
            REFUND_STATUS_BADGE_CLASS[request.refundStatus],
          )}
        >
          환불 {REFUND_STATUS_LABEL[request.refundStatus]}
        </span>
      )}
    </>
  );
}

export function OrderRequestTable({
  requests,
  isLoading,
  isFetching,
  hasActiveFilters,
  selectedOrderId,
  onOpenDetail,
  onAction,
}: OrderRequestTableProps) {
  return (
    <Table
      aria-busy={isFetching}
      className={cn(
        "duration-normal transition-opacity",
        isFetching && !isLoading && "opacity-60",
      )}
    >
      <TableHeader>
        <TableRow>
          <TableHead className={HEAD_CLASS}>접수번호</TableHead>
          <TableHead className={HEAD_CLASS}>주문 · 받는 분</TableHead>
          <TableHead className={HEAD_CLASS}>처리</TableHead>
          <TableHead className={HEAD_CLASS}>상품 · 사유</TableHead>
          <TableHead className={cn(HEAD_CLASS, "text-right")}>
            환불 금액
          </TableHead>
          <TableHead className={HEAD_CLASS}>메모</TableHead>
          <TableHead className={cn(HEAD_CLASS, "text-right")}>
            <span className="sr-only">작업</span>
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading ? (
          SKELETON_ROW_KEYS.map((key) => (
            <TableRow key={key}>
              {Array.from({ length: COLUMN_COUNT }, (_, index) => (
                <TableCell className={CELL_CLASS} key={`${key}-${index}`}>
                  <Skeleton className="h-4 w-16" rounded />
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : requests.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell className="px-4 py-16" colSpan={COLUMN_COUNT}>
              <div className="flex flex-col items-center gap-2 text-center">
                <Inbox className="size-8 text-gray-300" />
                <p className="font-medium text-gray-900">
                  {hasActiveFilters
                    ? "조건에 맞는 접수가 없습니다"
                    : "처리할 접수가 없습니다"}
                </p>
                <p className="max-w-sm text-sm text-gray-500">
                  즉시 취소는 고객이 신청하는 순간 승인돼 ‘승인’에서 볼 수
                  있습니다.
                </p>
              </div>
            </TableCell>
          </TableRow>
        ) : (
          requests.map((request) => {
            const isSelected = selectedOrderId === request.orderId;

            return (
              <TableRow
                aria-selected={isSelected}
                className={cn(isSelected && "bg-gray-100 hover:bg-gray-100")}
                key={request.requestId}
              >
                <TableCell className={CELL_CLASS}>
                  <p className="font-medium tabular-nums text-gray-900">
                    {request.requestNumber}
                  </p>
                  <p className="text-xs tabular-nums text-gray-500">
                    {formatTaipeiDateTime(request.requestedAt)}
                  </p>
                </TableCell>
                <TableCell className={CELL_CLASS}>
                  <p className="tabular-nums">{request.orderNumber}</p>
                  <p className="text-xs text-gray-500">
                    {request.recipientName ?? EMPTY_VALUE}
                  </p>
                </TableCell>
                <TableCell className={CELL_CLASS}>
                  <p className="text-sm text-gray-900">
                    {ORDER_REQUEST_KIND_LABEL[request.kind]}
                  </p>
                  <span
                    className={cn(
                      BADGE_CLASS,
                      "mt-1",
                      ORDER_REQUEST_STATUS_BADGE_CLASS[request.status],
                    )}
                  >
                    {ORDER_REQUEST_STATUS_LABEL[request.status]}
                  </span>
                </TableCell>
                <TableCell className={CELL_CLASS}>
                  <ul className="space-y-1">
                    {request.items.map((item) => (
                      <li className="text-sm" key={item.orderItemId}>
                        <span className="text-gray-900">
                          {item.productName ?? `상품 ${item.orderItemId}`}
                        </span>
                        {item.optionText && (
                          <span className="text-gray-500">
                            {" "}
                            · {item.optionText}
                          </span>
                        )}
                        <span className="text-gray-900">
                          {" "}
                          {item.quantity}개
                        </span>
                        {(item.reason || item.isOverdue) && (
                          <p className="text-xs text-gray-500">
                            {item.reason &&
                              ORDER_REQUEST_REASON_LABEL[item.reason]}
                            {item.reasonDetail && ` · ${item.reasonDetail}`}
                            {item.isOverdue && (
                              <span className="text-orange-700">
                                {item.reason ? " · " : ""}기한 지난 접수
                              </span>
                            )}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </TableCell>
                <TableCell
                  className={cn(CELL_CLASS, "text-right tabular-nums")}
                >
                  <RefundAmountCell request={request} />
                </TableCell>
                <TableCell
                  className={cn(CELL_CLASS, "max-w-48 text-xs text-gray-500")}
                >
                  {request.adminNote ?? EMPTY_VALUE}
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "text-right")}>
                  <div className="flex justify-end gap-1.5">
                    {request.status === "REQUESTED" && (
                      <>
                        <CompactButton
                          onClick={() => onAction(request, "approve")}
                          size="sm"
                        >
                          승인
                        </CompactButton>
                        <CompactButton
                          onClick={() => onAction(request, "close")}
                          size="sm"
                          variant="outline"
                        >
                          종료
                        </CompactButton>
                      </>
                    )}
                    <CompactButton
                      onClick={() => onOpenDetail(request)}
                      size="sm"
                      variant="outline"
                    >
                      주문 보기
                    </CompactButton>
                  </div>
                </TableCell>
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
