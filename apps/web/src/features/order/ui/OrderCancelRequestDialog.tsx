"use client";

import { useMemo, useState } from "react";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { toNTCurrency } from "@shared/lib/utils";
import { readErrorInfo } from "@shared/lib/utils/error";
import type {
  GetUserOrderDetailRes,
  UserOrderCancelReason,
  UserOrderRefundBreakdown,
} from "@shared/services/userOrder";
import { StatusNotice } from "@shared/ui/status-card";

import {
  useUserOrderCancelMutation,
  useUserOrderCancelPreviewQuery,
} from "@entities/order";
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
  CANCEL_HINT_KEY,
  CANCEL_REASONS,
  toRequestItems,
  type RequestSelection,
} from "../model/orderRequest";

type Selection = Record<number, RequestSelection<UserOrderCancelReason>>;

interface OrderCancelRequestDialogProps {
  order: GetUserOrderDetailRes;
  open: boolean;
  onOpenChange(open: boolean): void;
}

/**
 * 상품 단위 취소 신청. 창이 닫히면 내용을 걷어내 다시 열 때 새 접수 키로 시작한다.
 */
export function OrderCancelRequestDialog({
  order,
  open,
  onOpenChange,
}: OrderCancelRequestDialogProps) {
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
          <CancelForm
            onClose={() => onOpenChange(false)}
            onPendingChange={setIsPending}
            order={order}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

/** 고른 상품 하나면 처음부터 골라 둔다. 여럿이면 고객이 고른다 */
const initialSelection = (rows: ReadonlyArray<PickerRow<string>>): Selection =>
  rows.length === 1
    ? {
        [rows[0].item.orderItemId]: {
          quantity: rows[0].maxQuantity,
          reason: null,
          reasonDetail: "",
        },
      }
    : {};

function CancelForm({
  order,
  onClose,
  onPendingChange,
}: {
  order: GetUserOrderDetailRes;
  onClose(): void;
  onPendingChange(pending: boolean): void;
}) {
  const t = useTranslations();

  const rows = useMemo<PickerRow<UserOrderCancelReason>[]>(
    () =>
      order.items
        .filter((item) => item.cancelableQuantity > 0)
        .map((item) => ({
          item,
          maxQuantity: item.cancelableQuantity,
          reasons: CANCEL_REASONS,
        })),
    [order.items],
  );

  // 창을 열 때 한 번만 만든다. 실패해서 다시 눌러도 같은 값을 보내야 두 번 접수되지 않는다
  const [requestKey] = useState(() => crypto.randomUUID());
  const [selection, setSelection] = useState<Selection>(() =>
    initialSelection(rows),
  );
  const [isAmountChanged, setIsAmountChanged] = useState(false);

  const items = toRequestItems(selection);
  // 쿼리 키는 값으로 비교된다. 사유만 바꾸면 수량이 같아 다시 묻지 않는다
  const previewItems = items.map(({ orderItemId, quantity }) => ({
    orderItemId,
    quantity,
  }));

  const preview = useUserOrderCancelPreviewQuery(order.orderId, previewItems);
  const mutation = useUserOrderCancelMutation();

  const kind = preview.data?.kind;
  const refund = preview.data?.refund ?? null;
  // 하나라도 이미 출발했으면 신청 전체가 철회가 된다. 아직 안 보낸 상품만 따로 취소하면 빠르다
  const showsSplitHint =
    kind === "WITHDRAWAL" &&
    items.some(
      (selected) =>
        order.items.find((item) => item.orderItemId === selected.orderItemId)
          ?.cancelKind !== "WITHDRAWAL",
    );

  const canSubmit =
    items.length > 0 &&
    !!preview.data &&
    !preview.isFetching &&
    !mutation.isPending;

  const handleChange = (
    orderItemId: number,
    next: RequestSelection<UserOrderCancelReason>,
  ) => {
    setIsAmountChanged(false);
    setSelection((prev) => ({ ...prev, [orderItemId]: next }));
  };

  const handleSubmit = () => {
    if (!canSubmit || !preview.data) return;

    onPendingChange(true);
    mutation.mutate(
      {
        orderId: order.orderId,
        requestKey,
        expectedRefundAmount: refund?.totalAmount ?? null,
        items,
      },
      {
        onSuccess: () => {
          toast.success(t("order_cancel_done"));
          onClose();
        },
        onError: async (error) => {
          const info = await readErrorInfo(error);

          if (info.status === 409 && info.data?.preview) {
            // 금액이 바뀌었다. 새 금액을 보여주고 다시 확인받는다 — 저절로 다시 보내지 않는다
            setIsAmountChanged(true);
            void preview.refetch();
            return;
          }
          toast.error(
            t(
              info.status === 409 && info.data?.items
                ? "order_request_quantity_changed"
                : info.status === 409
                  ? "order_cancel_not_allowed"
                  : "order_cancel_failed",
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
          {t("order_cancel_dialog_title")}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {t("order_cancel_dialog_title")}
        </DialogDescription>
      </VStack>

      <div className="mt-5">
        <OrderRequestItemPicker
          disabled={mutation.isPending}
          onChange={handleChange}
          rows={rows}
          selection={selection}
        />
      </div>

      {items.length > 0 && (
        <section
          aria-busy={preview.isFetching}
          className={cn(
            "bg-black/3 mt-5 grid gap-1 rounded-sm px-4 py-3 transition-opacity",
            preview.isFetching && "opacity-50",
          )}
        >
          <h3 className="text-body-4 mb-1 font-semibold">
            {t("order_refund_preview_title")}
          </h3>
          {kind === "WITHDRAWAL" ? (
            <p className="text-body-4 text-black/70">
              {t("order_cancel_withdraw_amount_hint")}
            </p>
          ) : refund ? (
            <RefundRows refund={refund} />
          ) : (
            <p className="text-body-4 text-neutral">
              {preview.isError
                ? t("order_cancel_failed")
                : t("shipping_calculating")}
            </p>
          )}
        </section>
      )}

      <div className="mt-4 grid gap-2">
        {isAmountChanged && (
          <StatusNotice tone="warn">
            {t("order_cancel_amount_changed")}
          </StatusNotice>
        )}
        {kind && <StatusNotice>{t(CANCEL_HINT_KEY[kind])}</StatusNotice>}
        {showsSplitHint && (
          <StatusNotice>{t("order_cancel_withdraw_split_hint")}</StatusNotice>
        )}
      </div>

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
          disabled={!canSubmit}
          onClick={handleSubmit}
          type="button"
        >
          {mutation.isPending
            ? t("order_cancel_submitting")
            : refund && kind !== "WITHDRAWAL" && refund.totalAmount > 0
              ? t("order_cancel_submit_amount", {
                  amount: toNTCurrency(refund.totalAmount),
                })
              : t("order_cancel_request")}
        </Button>
      </DialogFooter>
    </>
  );
}

function RefundRows({ refund }: { refund: UserOrderRefundBreakdown }) {
  const t = useTranslations();
  const rows = [
    { label: t("total_product_amount"), value: refund.productAmount },
    { label: t("korea_shipping_fee"), value: refund.koreaShippingFee },
    { label: t("domestic_shipping_fee"), value: refund.domesticShippingFee },
  ];

  return (
    <dl className="grid gap-1">
      {rows.map((row) => (
        <div className="text-body-4 flex justify-between gap-4" key={row.label}>
          <dt className="text-black/60">{row.label}</dt>
          <dd className="tabular-nums">{toNTCurrency(row.value)}</dd>
        </div>
      ))}
      <div className="text-body-3 mt-1 flex justify-between gap-4 border-t border-black/10 pt-2 font-semibold">
        <dt>{t("order_refund_expected")}</dt>
        <dd className="tabular-nums">{toNTCurrency(refund.totalAmount)}</dd>
      </div>
    </dl>
  );
}
