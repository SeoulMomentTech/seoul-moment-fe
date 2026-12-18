"use client";

import { useMemo, useState } from "react";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { readErrorInfo } from "@shared/lib/utils/error";
import type {
  GetUserOrderDetailRes,
  UserOrderReturnReason,
} from "@shared/services/userOrder";
import { StatusNotice } from "@shared/ui/status-card";

import { useUserOrderReturnMutation } from "@entities/order";
import { formatTaipeiDate } from "@entities/payment";
import {
  Button,
  cn,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  VStack,
} from "@seoul-moment/ui";

import {
  OrderRequestItemPicker,
  type PickerRow,
} from "./OrderRequestItemPicker";
import {
  getReturnDeadline,
  getReturnReasons,
  toRequestItems,
  type RequestSelection,
} from "../model/orderRequest";

type Selection = Record<number, RequestSelection<UserOrderReturnReason>>;

interface OrderReturnRequestDialogProps {
  order: GetUserOrderDetailRes;
  open: boolean;
  onOpenChange(open: boolean): void;
}

/**
 * 반품 신청. 받은 상품만 고를 수 있고 미리보기·금액이 없다 — 환불액은 물건을 확인한 뒤 정한다.
 * 기한이 지난 상품만 남았으면 "상품 문제 접수"로 바뀌고 단순 변심을 고를 수 없다.
 */
export function OrderReturnRequestDialog({
  order,
  open,
  onOpenChange,
}: OrderReturnRequestDialogProps) {
  const [isPending, setIsPending] = useState(false);

  return (
    <Dialog
      onOpenChange={(next) => {
        if (!next && isPending) return;
        onOpenChange(next);
      }}
      open={open}
    >
      <DialogContent
        className={cn(
          "max-h-[90dvh] gap-0 overflow-y-auto border-0 bg-white p-6",
          "sm:w-120 sm:max-w-120 sm:rounded-lg",
        )}
        showCloseButton={false}
      >
        {open && (
          <ReturnForm
            onClose={() => onOpenChange(false)}
            onPendingChange={setIsPending}
            order={order}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ReturnForm({
  order,
  onClose,
  onPendingChange,
}: {
  order: GetUserOrderDetailRes;
  onClose(): void;
  onPendingChange(pending: boolean): void;
}) {
  const t = useTranslations();

  const rows = useMemo<PickerRow<UserOrderReturnReason>[]>(
    () =>
      order.items
        .filter((item) => item.returnableQuantity > 0)
        .map((item) => ({
          item,
          maxQuantity: item.returnableQuantity,
          reasons: getReturnReasons(item.returnKind),
        })),
    [order.items],
  );

  // 창을 열 때 한 번만 만든다
  const [requestKey] = useState(() => crypto.randomUUID());
  const [selection, setSelection] = useState<Selection>(() =>
    rows.length === 1
      ? {
          [rows[0].item.orderItemId]: {
            quantity: rows[0].maxQuantity,
            reason: null,
            reasonDetail: "",
          },
        }
      : {},
  );
  const mutation = useUserOrderReturnMutation();

  const isIssueOnly = rows.every(
    (row) => row.item.returnKind === "PRODUCT_ISSUE",
  );
  // 기한 안 반품이 되는 상품의 마감만 알린다
  const deadline = getReturnDeadline(
    order,
    rows
      .filter((row) => row.item.returnKind === "RETURN")
      .map((row) => row.item.orderItemId),
  );
  const items = toRequestItems(selection);
  const title = t(isIssueOnly ? "order_issue_title" : "order_return_title");

  const handleSubmit = () => {
    if (items.length === 0 || mutation.isPending) return;

    onPendingChange(true);
    mutation.mutate(
      { orderId: order.orderId, requestKey, items },
      {
        onSuccess: () => {
          toast.success(t("order_return_received_hint"));
          onClose();
        },
        onError: async (error) => {
          const info = await readErrorInfo(error);
          toast.error(
            t(
              info.status === 409 && info.data?.orderItemIds
                ? "order_return_overdue_change_of_mind"
                : info.status === 409 && info.data?.items
                  ? "order_request_quantity_changed"
                  : "order_return_failed",
            ),
          );
        },
        onSettled: () => onPendingChange(false),
      },
    );
  };

  return (
    <>
      <VStack className="w-full" gap={8}>
        <DialogTitle className="text-title-4 text-foreground text-left font-semibold leading-tight">
          {title}
        </DialogTitle>
        <DialogDescription className="sr-only">{title}</DialogDescription>
      </VStack>

      <div className="mt-5">
        <OrderRequestItemPicker
          disabled={mutation.isPending}
          onChange={(orderItemId, next) =>
            setSelection((prev) => ({ ...prev, [orderItemId]: next }))
          }
          rows={rows}
          selection={selection}
        />
      </div>

      {deadline && !isIssueOnly && (
        <div className="mt-4">
          <StatusNotice>
            {t("order_return_until", {
              date: formatTaipeiDate(deadline, { endOfDay: true }),
            })}
          </StatusNotice>
        </div>
      )}

      <DialogFooter className="mt-5 flex-row gap-2">
        <Button
          className="flex-1 rounded-sm border-black/20 py-3 font-semibold text-black"
          disabled={mutation.isPending}
          onClick={onClose}
          type="button"
          variant="outline"
        >
          {t("close")}
        </Button>
        <Button
          className="flex-1 rounded-sm bg-black py-3 font-semibold text-white"
          disabled={items.length === 0 || mutation.isPending}
          onClick={handleSubmit}
          type="button"
        >
          {mutation.isPending ? t("order_cancel_submitting") : title}
        </Button>
      </DialogFooter>
    </>
  );
}
