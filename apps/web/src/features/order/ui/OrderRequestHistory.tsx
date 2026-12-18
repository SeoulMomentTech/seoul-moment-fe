"use client";

import { useTranslations } from "next-intl";

import { toNTCurrency } from "@shared/lib/utils";
import type {
  GetUserOrderDetailRes,
  UserOrderRequest,
} from "@shared/services/userOrder";

import { formatTaipeiDateTime } from "@entities/payment";

import { getRequestStatusKeys } from "../model/orderRequest";

/** 환불 상태 줄의 색. 지연은 고객센터가 이어서 처리하지만 눈에 띄게 둔다 */
const toneOf = (request: UserOrderRequest) =>
  request.refundStatus === "FAILED"
    ? "text-danger"
    : request.status === "REQUESTED"
      ? "text-[#b5541a]"
      : "text-black/70";

/**
 * 취소·반품 접수 내역 (최신순). 상태 문구는 status 와 refundStatus 를 함께 보고 정한다.
 * 환불이 FAILED 여도 취소는 확정이라 "환불 지연"으로만 알린다.
 */
export function OrderRequestHistory({
  order,
}: {
  order: Pick<GetUserOrderDetailRes, "items" | "requests">;
}) {
  const t = useTranslations();
  const nameOf = (orderItemId: number) =>
    order.items.find((item) => item.orderItemId === orderItemId)?.productName ??
    "";

  return (
    <div className="grid gap-2">
      <h3 className="text-body-4 font-semibold">
        {t("order_request_history")}
      </h3>
      <ul className="grid gap-2">
        {order.requests.map((request) => (
          <li
            className="grid gap-1.5 rounded-sm border border-black/10 px-4 py-3"
            key={request.requestId}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-body-5 text-neutral font-mono tabular-nums">
                {request.requestNumber} ·{" "}
                {formatTaipeiDateTime(request.requestedAt)}
              </span>
              <span className={`text-body-4 font-semibold ${toneOf(request)}`}>
                {getRequestStatusKeys(request)
                  .map((key) => t(key))
                  .join(" · ")}
              </span>
            </div>
            <ul className="grid gap-0.5">
              {request.items.map((item) => (
                <li
                  className="text-body-4 flex justify-between gap-3"
                  key={item.orderItemId}
                >
                  <span className="min-w-0 truncate">
                    {nameOf(item.orderItemId)}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {t("order_item_count", { count: item.quantity })}
                  </span>
                </li>
              ))}
            </ul>
            {request.refund && request.refund.totalAmount > 0 && (
              <p className="text-body-4 flex justify-between gap-3 border-t border-black/10 pt-1.5">
                <span className="text-black/60">
                  {t("order_refund_amount")}
                </span>
                <span className="font-semibold tabular-nums">
                  {toNTCurrency(request.refund.totalAmount)}
                </span>
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
