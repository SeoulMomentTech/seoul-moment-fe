import { PackageOpen } from "lucide-react";

import { CompactButton } from "@shared/components/compact-form";
import {
  LOGISTICS_CHANNEL_LABEL,
  PARCEL_FAILURE_LABEL,
  PARCEL_REGISTRATION_STATUS_LABEL,
} from "@shared/constants/logistics";
import type {
  AdminLogisticsChannel,
  AdminLogisticsParcel,
  AdminParcelRegisterResult,
} from "@shared/services/logistics";
import { formatCurrency, formatNumber } from "@shared/utils/format";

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

import { resolveChannel } from "../lib/parcel";

const SKELETON_ROW_KEYS = ["row-1", "row-2", "row-3", "row-4", "row-5"];
const COLUMN_COUNT = 6;

const CELL_CLASS = "px-4 py-3 align-top";
const HEAD_CLASS = "px-4 text-xs font-medium text-gray-500";

interface ParcelTableProps {
  parcels: AdminLogisticsParcel[];
  isLoading: boolean;
  isFetching: boolean;
  emptyMessage: string;
  /** 이 탭에서 고를 수 있는 박스인지 */
  isSelectable(parcel: AdminLogisticsParcel): boolean;
  selectedIds: Set<number>;
  onToggle(parcel: AdminLogisticsParcel, checked: boolean): void;
  onToggleAll(checked: boolean): void;
  /** 접수 탭에서만 방식을 고른다 */
  pickedChannels?: Record<number, AdminLogisticsChannel>;
  onPickChannel?(
    parcel: AdminLogisticsParcel,
    channel: AdminLogisticsChannel,
  ): void;
  /** 방금 보낸 접수의 결과 */
  results: Record<number, AdminParcelRegisterResult>;
  renderActions?(parcel: AdminLogisticsParcel): React.ReactNode;
  onOpenOrder(parcel: AdminLogisticsParcel): void;
}

function RegisterResult({ result }: { result: AdminParcelRegisterResult }) {
  if (result.isSuccess) {
    return (
      <p className="mt-1 text-xs font-medium text-green-700">
        접수됨 {result.trackingNo}
      </p>
    );
  }
  // RESULT_UNKNOWN 은 실패가 아니라 확인 전이다
  const isUnknown = result.failure === "RESULT_UNKNOWN";
  return (
    <p
      className={cn(
        "mt-1 text-xs",
        isUnknown ? "text-orange-700" : "text-red-600",
      )}
    >
      {result.failure ? PARCEL_FAILURE_LABEL[result.failure] : "접수 실패"}
      {result.message && ` · ${result.message}`}
    </p>
  );
}

function ChannelCell({
  parcel,
  picked,
  onPick,
}: {
  parcel: AdminLogisticsParcel;
  picked?: AdminLogisticsChannel;
  onPick?(channel: AdminLogisticsChannel): void;
}) {
  if (parcel.registration && parcel.registration.status !== "CANCELED") {
    const { registration } = parcel;
    return (
      <>
        <p className="text-sm">
          {LOGISTICS_CHANNEL_LABEL[registration.channel]}
        </p>
        <p
          className={cn(
            "text-xs",
            registration.status === "FAILED" ? "text-red-600" : "text-gray-500",
          )}
        >
          {PARCEL_REGISTRATION_STATUS_LABEL[registration.status]}
          {parcel.trackingNo && ` · ${parcel.trackingNo}`}
        </p>
        {registration.failureMessage && (
          <p className="text-xs text-red-600">{registration.failureMessage}</p>
        )}
        {registration.lastStatusMessage && (
          <p className="text-xs text-gray-500">
            {registration.lastStatusMessage}
          </p>
        )}
      </>
    );
  }

  if (parcel.channels.length === 0) {
    return (
      <span className="text-xs text-gray-500">자동 접수 없음 (직접 발송)</span>
    );
  }

  const current = resolveChannel(parcel, picked);

  return (
    <>
      {onPick && current ? (
        <select
          aria-label={`${parcel.orderNumber} 배송 방식`}
          className="h-8 rounded-md border border-gray-300 bg-white px-2 text-sm"
          disabled={parcel.isShippingBlocked}
          onChange={(event) =>
            onPick(event.target.value as AdminLogisticsChannel)
          }
          value={current.channel}
        >
          {parcel.channels
            .filter((channel) => channel.isAvailable)
            .map((channel) => (
              <option key={channel.channel} value={channel.channel}>
                {LOGISTICS_CHANNEL_LABEL[channel.channel]}
              </option>
            ))}
        </select>
      ) : (
        <ul className="space-y-0.5 text-xs text-gray-500">
          {parcel.channels.map((channel) => (
            <li key={channel.channel}>
              {LOGISTICS_CHANNEL_LABEL[channel.channel]}
              {channel.unavailableReason &&
                ` · ${PARCEL_FAILURE_LABEL[channel.unavailableReason]}`}
            </li>
          ))}
        </ul>
      )}
      {current && current.exceededAmount > 0 && (
        <p className="mt-1 text-xs text-orange-700">
          보상 한도 {formatCurrency(current.exceededAmount)} 초과
        </p>
      )}
    </>
  );
}

export function ParcelTable({
  parcels,
  isLoading,
  isFetching,
  emptyMessage,
  isSelectable,
  selectedIds,
  onToggle,
  onToggleAll,
  pickedChannels,
  onPickChannel,
  results,
  renderActions,
  onOpenOrder,
}: ParcelTableProps) {
  const selectable = parcels.filter(isSelectable);
  const isAllSelected =
    selectable.length > 0 &&
    selectable.every((parcel) => selectedIds.has(parcel.parcelId));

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
          <TableHead className={cn(HEAD_CLASS, "w-10")}>
            <input
              aria-label="이 페이지 전체 선택"
              checked={isAllSelected}
              className="size-4 accent-gray-900"
              disabled={selectable.length === 0}
              onChange={(event) => onToggleAll(event.target.checked)}
              type="checkbox"
            />
          </TableHead>
          <TableHead className={HEAD_CLASS}>주문 · 받는 분 · 받는 곳</TableHead>
          <TableHead className={HEAD_CLASS}>담긴 상품</TableHead>
          <TableHead className={HEAD_CLASS}>박스 상태</TableHead>
          <TableHead className={HEAD_CLASS}>방식</TableHead>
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
        ) : parcels.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell className="px-4 py-16" colSpan={COLUMN_COUNT}>
              <div className="flex flex-col items-center gap-2 text-center">
                <PackageOpen className="size-8 text-gray-300" />
                <p className="font-medium text-gray-900">{emptyMessage}</p>
              </div>
            </TableCell>
          </TableRow>
        ) : (
          parcels.map((parcel) => {
            const canSelect = isSelectable(parcel);
            const result = results[parcel.parcelId];

            return (
              <TableRow
                className={cn(parcel.isShippingBlocked && "bg-gray-50")}
                key={parcel.parcelId}
              >
                <TableCell className={CELL_CLASS}>
                  <input
                    aria-label={`${parcel.orderNumber} 선택`}
                    checked={selectedIds.has(parcel.parcelId)}
                    className="size-4 accent-gray-900"
                    disabled={!canSelect}
                    onChange={(event) => onToggle(parcel, event.target.checked)}
                    type="checkbox"
                  />
                </TableCell>
                <TableCell className={CELL_CLASS}>
                  <p className="font-medium tabular-nums text-gray-900">
                    {parcel.orderNumber}
                  </p>
                  <p className="text-sm text-gray-600">
                    {parcel.recipientName} · {parcel.destination}
                  </p>
                  <p className="text-xs tabular-nums text-gray-500">
                    상품 {formatCurrency(parcel.goodsAmount)} ·{" "}
                    {parcel.weightG === null
                      ? "무게 없음"
                      : `${formatNumber(parcel.weightG)}g`}
                  </p>
                </TableCell>
                <TableCell className={CELL_CLASS}>
                  <ul className="space-y-0.5 text-sm">
                    {parcel.items.map((item) => (
                      <li key={item.orderItemId}>
                        {item.productName ?? `상품 ${item.orderItemId}`}
                        {item.optionText && (
                          <span className="text-gray-500">
                            {" "}
                            · {item.optionText}
                          </span>
                        )}{" "}
                        {item.quantity}개
                      </li>
                    ))}
                  </ul>
                </TableCell>
                <TableCell className={CELL_CLASS}>
                  <p className="text-sm text-gray-900">{parcel.statusLabel}</p>
                  {parcel.isShippingBlocked && (
                    <p className="mt-0.5 text-xs font-medium text-red-600">
                      발송 금지 · 취소·환불 확인
                    </p>
                  )}
                  {parcel.isConfirmationHeld && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      구매확정 보류
                    </p>
                  )}
                </TableCell>
                <TableCell className={CELL_CLASS}>
                  <ChannelCell
                    onPick={
                      onPickChannel
                        ? (channel) => onPickChannel(parcel, channel)
                        : undefined
                    }
                    parcel={parcel}
                    picked={pickedChannels?.[parcel.parcelId]}
                  />
                  {result && <RegisterResult result={result} />}
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "text-right")}>
                  <div className="flex justify-end gap-1.5">
                    {renderActions?.(parcel)}
                    <CompactButton
                      onClick={() => onOpenOrder(parcel)}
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
