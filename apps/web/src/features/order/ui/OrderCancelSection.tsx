"use client";

import { useState } from "react";

import { useTranslations } from "next-intl";

import { toNTCurrency } from "@shared/lib/utils";
import type { GetUserOrderDetailRes } from "@shared/services/userOrder";
import {
  StatusInfo,
  StatusNotice,
  type StatusInfoRow,
} from "@shared/ui/status-card";

import { formatTaipeiDateTime } from "@entities/payment";
import { Button } from "@seoul-moment/ui";

import { OrderCancelRequestDialog } from "./OrderCancelRequestDialog";
import { OrderRequestHistory } from "./OrderRequestHistory";
import { OrderReturnRequestDialog } from "./OrderReturnRequestDialog";
import { OrderSection } from "./OrderSection";
import {
  getCancelNotice,
  isPartialRefund,
  REFUND_STATUS_KEY,
  showsCancelSection,
  type CancelNotice,
} from "../model/orderCancel";
import { canRequestCancel, canRequestReturn } from "../model/orderRequest";

type Translate = ReturnType<typeof useTranslations>;

const NOTICE_KEY: Record<Exclude<CancelNotice, null>, string> = {
  delayed: "order_refund_delayed_notice",
  card: "order_refund_card_notice",
  received: "order_cancel_received_notice",
};

interface OrderCancelSectionProps {
  order: GetUserOrderDetailRes;
}

type OpenDialog = "cancel" | "return" | null;

/**
 * 주문 상세의 취소·반품. 버튼은 상품별 신청 가능 수량만 따른다 — 시간이나 배송 단계로 화면이
 * 판단하지 않는다. 준비 중 상품과 받은 상품이 섞이면 두 버튼이 함께 보인다. 예전 주문 단위
 * 취소·환불이 있으면 그 상태도 함께 보인다.
 */
export function OrderCancelSection({ order }: OrderCancelSectionProps) {
  const t = useTranslations();
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);

  const notice = getCancelNotice(order);
  const hasLegacy = showsCancelSection(order);
  const canCancel = canRequestCancel(order);
  const canReturn = canRequestReturn(order);
  const hasRequests = order.requests.length > 0;

  if (!hasLegacy && !canCancel && !canReturn && !hasRequests) return null;

  return (
    <OrderSection title={t("order_cancel_section")}>
      <div className="grid gap-4">
        {(canCancel || canReturn) && (
          <div className="flex flex-wrap gap-2 max-sm:grid max-sm:grid-cols-2">
            {canCancel && (
              <Button
                className="h-11 rounded-sm border-black/20 px-6 font-semibold text-black"
                onClick={() => setOpenDialog("cancel")}
                type="button"
                variant="outline"
              >
                {t("order_cancel_request")}
              </Button>
            )}
            {canReturn && (
              <Button
                className="h-11 rounded-sm border-black/20 px-6 font-semibold text-black"
                onClick={() => setOpenDialog("return")}
                type="button"
                variant="outline"
              >
                {t("order_return_title")}
              </Button>
            )}
          </div>
        )}

        {hasRequests && <OrderRequestHistory order={order} />}

        {hasLegacy && <StatusInfo rows={toCancelRows(order, t)} />}
        {notice && (
          <StatusNotice tone={notice === "delayed" ? "danger" : "neutral"}>
            {t(NOTICE_KEY[notice])}
          </StatusNotice>
        )}
      </div>

      {canCancel && (
        <OrderCancelRequestDialog
          onOpenChange={(open) => setOpenDialog(open ? "cancel" : null)}
          open={openDialog === "cancel"}
          order={order}
        />
      )}
      {canReturn && (
        <OrderReturnRequestDialog
          onOpenChange={(open) => setOpenDialog(open ? "return" : null)}
          open={openDialog === "return"}
          order={order}
        />
      )}
    </OrderSection>
  );
}

function toCancelRows(
  order: GetUserOrderDetailRes,
  t: Translate,
): StatusInfoRow[] {
  const { refund } = order;

  return [
    ...(order.cancellationRequestedAt
      ? [
          {
            label: t("order_cancel_requested_at"),
            value: formatTaipeiDateTime(order.cancellationRequestedAt),
          },
        ]
      : []),
    ...(refund
      ? [
          {
            label: t("order_refund_status"),
            value: isPartialRefund(order)
              ? `${t(REFUND_STATUS_KEY[refund.status])} · ${t("order_refund_partial")}`
              : t(REFUND_STATUS_KEY[refund.status]),
          },
          {
            label: t("order_refund_amount"),
            value: toNTCurrency(refund.amount),
          },
          ...(refund.completedAt
            ? [
                {
                  label: t("order_refund_completed_at"),
                  value: formatTaipeiDateTime(refund.completedAt),
                },
              ]
            : []),
        ]
      : []),
    // 부분 환불이 여러 번이면 마지막 환불 금액과 합계가 다르다
    ...(order.refundedAmount > 0 &&
    order.refundedAmount !==
      (refund?.status === "COMPLETED" ? refund.amount : 0)
      ? [
          {
            label: t("order_refund_total"),
            value: toNTCurrency(order.refundedAmount),
            total: true,
          },
        ]
      : []),
  ];
}
