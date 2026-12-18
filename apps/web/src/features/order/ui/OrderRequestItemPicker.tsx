"use client";

import { useId } from "react";

import { useTranslations } from "next-intl";

import type { UserOrderDetailItem } from "@shared/services/userOrder";
import { BaseImage } from "@shared/ui/base-image";
import { Checkbox } from "@shared/ui/checkbox";
import { QuantityStepper } from "@shared/ui/quantity-stepper";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@shared/ui/select";

import { Textarea } from "@seoul-moment/ui";

import {
  REQUEST_REASON_DETAIL_MAX,
  REQUEST_REASON_KEY,
  type RequestSelection,
} from "../model/orderRequest";

/** 사유를 고르지 않았다는 값. Radix Select 는 빈 문자열 값을 받지 않는다 */
const NO_REASON = "NONE";

export interface PickerRow<Reason extends string> {
  item: UserOrderDetailItem;
  /** 이 창에서 고를 수 있는 최대 수량 */
  maxQuantity: number;
  reasons: ReadonlyArray<Reason>;
}

interface OrderRequestItemPickerProps<Reason extends string> {
  rows: ReadonlyArray<PickerRow<Reason>>;
  selection: Readonly<Record<number, RequestSelection<Reason>>>;
  disabled?: boolean;
  onChange(orderItemId: number, next: RequestSelection<Reason>): void;
}

/**
 * 취소·반품 창의 상품 고르기. 상품마다 체크·수량·사유(선택)를 받고, 기타를 고르면 상세 입력칸을
 * 연다. 고를 수 있는 수량이 0 인 상품은 호출부가 빼고 넘긴다.
 */
export function OrderRequestItemPicker<Reason extends string>({
  rows,
  selection,
  disabled = false,
  onChange,
}: OrderRequestItemPickerProps<Reason>) {
  return (
    <ul className="grid divide-y divide-black/10">
      {rows.map((row) => (
        <PickerLine
          disabled={disabled}
          key={row.item.orderItemId}
          onChange={(next) => onChange(row.item.orderItemId, next)}
          row={row}
          value={
            selection[row.item.orderItemId] ?? {
              quantity: 0,
              reason: null,
              reasonDetail: "",
            }
          }
        />
      ))}
    </ul>
  );
}

function PickerLine<Reason extends string>({
  row,
  value,
  disabled,
  onChange,
}: {
  row: PickerRow<Reason>;
  value: RequestSelection<Reason>;
  disabled: boolean;
  onChange(next: RequestSelection<Reason>): void;
}) {
  const t = useTranslations();
  const detailId = useId();
  const { item, maxQuantity, reasons } = row;
  const isSelected = value.quantity > 0;
  const name = `${item.productName}${item.optionText ? ` · ${item.optionText}` : ""}`;

  return (
    <li className="grid gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex items-center gap-3">
        <Checkbox
          aria-label={name}
          checked={isSelected}
          disabled={disabled}
          onChange={(event) =>
            onChange({
              ...value,
              quantity: event.target.checked ? maxQuantity : 0,
            })
          }
        />
        <BaseImage
          alt=""
          className="size-12 shrink-0 border border-black/[0.07] object-cover"
          height={96}
          src={item.imageUrl}
          unoptimized
          width={96}
        />
        <div className="min-w-0 flex-1">
          <p className="text-body-4 truncate font-semibold">
            {item.productName}
          </p>
          {item.optionText && (
            <p className="text-body-5 text-neutral truncate">
              {item.optionText}
            </p>
          )}
        </div>
        {maxQuantity > 1 ? (
          <QuantityStepper
            disabled={disabled || !isSelected}
            label={item.productName}
            max={maxQuantity}
            onChange={(quantity) => onChange({ ...value, quantity })}
            value={Math.max(value.quantity, 1)}
          />
        ) : (
          <span className="text-body-4 shrink-0 tabular-nums">
            {t("quantity")} 1
          </span>
        )}
      </div>

      {isSelected && (
        <div className="grid gap-2 pl-8">
          <Select
            disabled={disabled}
            onValueChange={(next) =>
              onChange({
                ...value,
                reason: next === NO_REASON ? null : (next as Reason),
              })
            }
            value={value.reason ?? NO_REASON}
          >
            <SelectTrigger
              aria-label={`${t("order_request_reason_label")} - ${item.productName}`}
              className="text-body-4 h-10 rounded-sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value={NO_REASON}>
                {t("order_request_reason_none")}
              </SelectItem>
              {reasons.map((reason) => (
                <SelectItem key={reason} value={reason}>
                  {t(
                    REQUEST_REASON_KEY[
                      reason as keyof typeof REQUEST_REASON_KEY
                    ],
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* 상세 사유는 기타일 때만 저장된다. 다른 사유에서는 칸을 열지 않는다 */}
          {value.reason === "OTHER" && (
            <div className="grid gap-1">
              <Textarea
                aria-label={t("order_request_reason_detail_placeholder")}
                className="h-20 resize-none"
                disabled={disabled}
                id={detailId}
                maxLength={REQUEST_REASON_DETAIL_MAX}
                onChange={(event) =>
                  onChange({ ...value, reasonDetail: event.target.value })
                }
                placeholder={t("order_request_reason_detail_placeholder")}
                value={value.reasonDetail}
              />
              <p className="text-body-5 text-right tabular-nums text-black/40">
                {value.reasonDetail.length}/{REQUEST_REASON_DETAIL_MAX}
              </p>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
