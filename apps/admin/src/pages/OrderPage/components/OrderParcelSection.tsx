import { useState, type FormEvent } from "react";

import { CompactButton, CompactInput } from "@shared/components/compact-form";
import {
  LOGISTICS_CHANNEL_LABEL,
  PARCEL_FAILURE_LABEL,
  PARCEL_REGISTRATION_STATUS_LABEL,
} from "@shared/constants/logistics";
import type { AdminParcelLogistics } from "@shared/services/logistics";
import type {
  AdminOrderItem,
  AdminOrderParcel,
  AdminOrderParcelEvent,
  AdminOrderParcelStatus,
  GetAdminOrderDetailResponse,
} from "@shared/services/order";
import { EMPTY_VALUE, formatCurrency } from "@shared/utils/format";
import { toast } from "sonner";

import { Label, cn } from "@seoul-moment/ui";

import { LOCAL_DELIVERY_FIELD_MAX } from "../constants";
import {
  useAdminOrderParcelCreateMutation,
  useAdminOrderParcelDeleteMutation,
  useAdminOrderParcelStatusMutation,
  useAdminOrderParcelUpdateMutation,
} from "../hooks";
import { OrderConfirmDialog } from "./OrderConfirmDialog";
import { Hint, Section, StatusBadge } from "./OrderDetailParts";
import {
  getOrderActionErrorMessage,
  getServerFirstErrorMessage,
} from "../lib/actionError";
import {
  buildCvsMapUrl,
  CVS_RETURN_ORDER_PARAM,
  getUnpackedItems,
  PARCEL_STATUS_GROUPS,
  toCvsChain,
} from "../lib/parcel";
import { formatTaipeiDateTime } from "../lib/taipeiDate";

const SELECT_CLASS =
  "h-8 rounded-md border border-gray-300 bg-white px-2 text-sm disabled:opacity-50";
const PARCEL_NOTE_MAX = 500;

/** datetime-local 값(이 PC 시간)을 ISO 로. 비우면 보내지 않는다 */
const toIsoOrUndefined = (value: string) =>
  value ? new Date(value).toISOString() : undefined;

const findItem = (items: AdminOrderItem[], orderItemId: number) =>
  items.find((item) => item.orderItemId === orderItemId);

const itemName = (item?: AdminOrderItem) =>
  item ? `${item.productName} · ${item.optionText}` : EMPTY_VALUE;

function ItemThumb({
  item,
  className,
}: {
  item?: AdminOrderItem;
  className?: string;
}) {
  return item?.imageUrl ? (
    <img
      alt=""
      className={cn(
        "shrink-0 rounded border border-gray-100 object-cover",
        className,
      )}
      src={item.imageUrl}
    />
  ) : (
    <span
      className={cn(
        "shrink-0 rounded border border-gray-100 bg-gray-50",
        className,
      )}
    />
  );
}

interface DetailProps {
  detail: GetAdminOrderDetailResponse;
}

/** 아직 박스에 담지 않은 상품. 고른 상품과 수량으로 박스 하나를 만든다 */
export function UnpackedItemsSection({ detail }: DetailProps) {
  const { order } = detail;
  const unpacked = getUnpackedItems(order);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const { mutate, isPending } = useAdminOrderParcelCreateMutation();

  if (unpacked.length === 0) return null;

  const selected = unpacked
    .map(({ orderItemId }) => ({
      orderItemId,
      quantity: quantities[orderItemId] ?? 0,
    }))
    .filter(({ quantity }) => quantity > 0);

  const setQuantity = (orderItemId: number, quantity: number) =>
    setQuantities((prev) => ({ ...prev, [orderItemId]: quantity }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (selected.length === 0 || isPending) return;

    mutate(
      { orderId: order.orderId, payload: { items: selected } },
      {
        onSuccess: () => {
          toast.success("박스를 만들었습니다.");
          setQuantities({});
        },
        onError: (error) =>
          toast.error(
            getServerFirstErrorMessage(error, "박스를 만들지 못했습니다.", {
              409: "남은 수량보다 많거나, 결제 완료가 아니거나 이미 배송 완료된 주문입니다.",
            }),
          ),
      },
    );
  };

  const totalUnpacked = unpacked.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Section title={`아직 담지 않은 상품 ${totalUnpacked}개`}>
      <form className="grid gap-2" onSubmit={handleSubmit}>
        <ul className="grid gap-1.5">
          {unpacked.map(({ orderItemId, quantity: remaining }) => {
            const item = findItem(order.items, orderItemId);
            const value = quantities[orderItemId] ?? 0;
            return (
              <li
                className="flex items-center gap-3 rounded-md border border-gray-200 px-3 py-2"
                key={orderItemId}
              >
                <input
                  aria-label={`${itemName(item)} 담기`}
                  checked={value > 0}
                  className="size-4 accent-gray-900"
                  onChange={(event) =>
                    setQuantity(
                      orderItemId,
                      event.target.checked ? remaining : 0,
                    )
                  }
                  type="checkbox"
                />
                <ItemThumb className="size-10" item={item} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-gray-900">
                    {item?.productName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {item?.optionText} · 남은 {remaining}개
                    {item?.dispatch && ` · ${item.dispatch.label}`}
                  </p>
                </div>
                <CompactInput
                  aria-label={`${itemName(item)} 담을 수량`}
                  className="w-16 text-right"
                  max={remaining}
                  min={0}
                  onChange={(event) =>
                    setQuantity(
                      orderItemId,
                      Math.min(
                        remaining,
                        Math.max(0, Number(event.target.value) || 0),
                      ),
                    )
                  }
                  type="number"
                  value={value}
                />
              </li>
            );
          })}
        </ul>
        <div className="flex items-center justify-between gap-2">
          <Hint>한국 출고와 대만 출고는 따로 나가므로 박스를 나눠 주세요.</Hint>
          <CompactButton
            disabled={selected.length === 0 || isPending}
            type="submit"
          >
            {isPending ? "만드는 중…" : "박스 만들기"}
          </CompactButton>
        </div>
      </form>
    </Section>
  );
}

function ParcelStatusForm({
  parcel,
  logistics,
}: {
  parcel: AdminOrderParcel;
  logistics?: AdminParcelLogistics;
}) {
  const [status, setStatus] = useState<AdminOrderParcelStatus>(parcel.status);
  const [deliveredAt, setDeliveredAt] = useState("");
  const [note, setNote] = useState("");
  const { mutate, isPending } = useAdminOrderParcelStatusMutation();

  const isBlocked = logistics?.isShippingBlocked ?? false;
  const isDelivered = status === "DELIVERED";
  // 같은 상태여도 수령 시각을 나중에 채울 수 있다
  const isChanged =
    status !== parcel.status || (isDelivered && deliveredAt !== "");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isChanged || isPending) return;

    mutate(
      {
        parcelIds: [parcel.parcelId],
        status,
        deliveredAt: isDelivered ? toIsoOrUndefined(deliveredAt) : undefined,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          toast.success(`박스 ${parcel.boxNo} 상태를 바꿨습니다.`);
          setNote("");
          setDeliveredAt("");
        },
        onError: (error) =>
          toast.error(
            getServerFirstErrorMessage(
              error,
              "박스 상태를 바꾸지 못했습니다.",
              {
                400: "수령 시각은 미래일 수 없습니다.",
                409: "발송 금지 박스이거나 바꿀 수 없는 상태입니다.",
              },
            ),
          ),
      },
    );
  };

  return (
    <form className="grid gap-2" onSubmit={handleSubmit}>
      <div className="flex gap-2">
        <select
          aria-label={`박스 ${parcel.boxNo} 상태`}
          className={cn(SELECT_CLASS, "min-w-0 flex-1")}
          onChange={(event) =>
            setStatus(event.target.value as AdminOrderParcelStatus)
          }
          value={status}
        >
          {PARCEL_STATUS_GROUPS.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map((option) => (
                <option
                  // 발송 금지 박스는 운송사에 넘길 수 없다
                  disabled={
                    isBlocked &&
                    option.value === "SHIPPED" &&
                    parcel.status !== "SHIPPED"
                  }
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <CompactButton disabled={!isChanged || isPending} type="submit">
          {isPending ? "변경 중…" : "상태 변경"}
        </CompactButton>
      </div>

      {status === "SHIPPED" && parcel.status !== "SHIPPED" && (
        <Hint>
          물건을 실제로 운송사에 넘길 때 누릅니다. 운송장만 만들었을 때는 누르지
          마세요. 넘긴 뒤에는 고객이 바로 취소할 수 없습니다.
        </Hint>
      )}

      {isDelivered && (
        <div className="grid gap-1.5">
          <Label
            className="text-xs text-gray-600"
            htmlFor={`parcel-${parcel.parcelId}-delivered-at`}
          >
            실제 수령 시각 (이 PC 시간 · 모르면 비워 두면 자동 구매확정을 하지
            않습니다)
          </Label>
          <CompactInput
            id={`parcel-${parcel.parcelId}-delivered-at`}
            onChange={(event) => setDeliveredAt(event.target.value)}
            type="datetime-local"
            value={deliveredAt}
          />
        </div>
      )}

      {isChanged && (
        <CompactInput
          aria-label={`박스 ${parcel.boxNo} 이력 메모`}
          maxLength={PARCEL_NOTE_MAX}
          onChange={(event) => setNote(event.target.value)}
          placeholder="이력에 남길 메모 (선택)"
          value={note}
        />
      )}
    </form>
  );
}

function ParcelTrackingForm({
  parcel,
  logistics,
}: {
  parcel: AdminOrderParcel;
  logistics?: AdminParcelLogistics;
}) {
  const initialCarrier = parcel.carrier ?? "";
  const initialTrackingNo = parcel.trackingNo ?? "";
  const initialHeld = logistics?.isConfirmationHeld ?? false;
  const [carrier, setCarrier] = useState(initialCarrier);
  const [trackingNo, setTrackingNo] = useState(initialTrackingNo);
  const [isHeld, setIsHeld] = useState(initialHeld);
  const { mutate, isPending } = useAdminOrderParcelUpdateMutation();

  const carrierChanged = carrier.trim() !== initialCarrier;
  const trackingNoChanged = trackingNo.trim() !== initialTrackingNo;
  const heldChanged = isHeld !== initialHeld;
  const isChanged = carrierChanged || trackingNoChanged || heldChanged;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isChanged || isPending) return;

    // 보낸 필드만 고친다. 빈 문자열이면 서버가 지운다
    mutate(
      {
        parcelId: parcel.parcelId,
        payload: {
          carrier: carrierChanged ? carrier.trim() : undefined,
          trackingNo: trackingNoChanged ? trackingNo.trim() : undefined,
          isConfirmationHeld: heldChanged ? isHeld : undefined,
        },
      },
      {
        onSuccess: () => toast.success(`박스 ${parcel.boxNo}를 저장했습니다.`),
        onError: (error) =>
          toast.error(
            getOrderActionErrorMessage(error, "박스를 저장하지 못했습니다."),
          ),
      },
    );
  };

  return (
    <form className="grid gap-2" onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-2">
        <CompactInput
          aria-label={`박스 ${parcel.boxNo} 운송사`}
          autoComplete="off"
          maxLength={LOCAL_DELIVERY_FIELD_MAX}
          onChange={(event) => setCarrier(event.target.value)}
          placeholder="운송사"
          value={carrier}
        />
        <CompactInput
          aria-label={`박스 ${parcel.boxNo} 운송장 번호`}
          autoComplete="off"
          maxLength={LOCAL_DELIVERY_FIELD_MAX}
          onChange={(event) => setTrackingNo(event.target.value)}
          placeholder="운송장 번호"
          value={trackingNo}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <label
          className="flex items-center gap-2 text-xs text-gray-700"
          htmlFor={`parcel-${parcel.parcelId}-held`}
        >
          <input
            checked={isHeld}
            className="size-4 accent-gray-900"
            id={`parcel-${parcel.parcelId}-held`}
            onChange={(event) => setIsHeld(event.target.checked)}
            type="checkbox"
          />
          자동 구매확정 보류 (분쟁·조사 중)
        </label>
        <CompactButton
          disabled={!isChanged || isPending}
          type="submit"
          variant="outline"
        >
          {isPending ? "저장 중…" : "저장"}
        </CompactButton>
      </div>
      <Hint>
        ECPay 로 접수하면 운송장이 저절로 들어옵니다. 손으로 보낸 박스만 직접
        적어 주세요.
      </Hint>
    </form>
  );
}

function ParcelEvents({ events }: { events: AdminOrderParcelEvent[] }) {
  if (events.length === 0) return null;

  return (
    <ul className="grid gap-1 border-t border-gray-100 pt-2 text-xs">
      {events.map((event) => (
        <li
          className={cn(
            "grid grid-cols-[7.5rem_1fr] gap-2",
            // 늦게 온 알림이라 기록만 한 이력은 흐리게 보여준다
            !event.isApplied && "opacity-50",
          )}
          key={event.eventId}
        >
          <span className="tabular-nums text-gray-500">
            {formatTaipeiDateTime(event.occurredAt)}
          </span>
          <span className="font-medium text-gray-900">{event.statusLabel}</span>
        </li>
      ))}
    </ul>
  );
}

function ParcelCard({
  detail,
  parcel,
  onDelete,
}: DetailProps & {
  parcel: AdminOrderParcel;
  onDelete(parcel: AdminOrderParcel): void;
}) {
  const { order, delivery } = detail;
  const logistics = delivery.parcelLogistics.find(
    (item) => item.parcelId === parcel.parcelId,
  );
  const events = delivery.parcelEvents.filter(
    (event) => event.parcelId === parcel.parcelId,
  );
  const registration = logistics?.registration;

  return (
    <li className="grid gap-3 rounded-md border border-gray-200 px-3 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-gray-900">
          박스 {parcel.boxNo}
        </span>
        <StatusBadge className="bg-gray-100 text-gray-700">
          {parcel.statusLabel}
        </StatusBadge>
        {logistics?.isShippingBlocked && (
          <StatusBadge className="bg-red-100 text-red-700">
            발송 금지
          </StatusBadge>
        )}
        {logistics?.isConfirmationHeld && (
          <StatusBadge className="bg-orange-100 text-orange-700">
            구매확정 보류
          </StatusBadge>
        )}
        {/* 운송사에 넘긴 박스는 지울 수 없다 */}
        {!parcel.handedOverAt && (
          <button
            className="ml-auto text-xs text-gray-500 underline underline-offset-4 hover:text-red-600"
            onClick={() => onDelete(parcel)}
            type="button"
          >
            박스 삭제
          </button>
        )}
      </div>

      <ul className="grid gap-1.5 text-sm">
        {parcel.items.map(({ orderItemId, quantity }) => {
          const item = findItem(order.items, orderItemId);
          return (
            <li className="flex items-center gap-2" key={orderItemId}>
              <ItemThumb className="size-8" item={item} />
              <span className="min-w-0 flex-1 truncate text-gray-900">
                {itemName(item)}
              </span>
              <span className="shrink-0 tabular-nums">{quantity}개</span>
            </li>
          );
        })}
      </ul>

      <dl className="grid gap-1 text-xs">
        {logistics && (
          <div className="flex justify-between gap-2">
            <dt className="text-gray-500">상품 금액</dt>
            <dd className="tabular-nums">
              {formatCurrency(logistics.goodsAmount)}
            </dd>
          </div>
        )}
        {registration && (
          <div className="flex justify-between gap-2">
            <dt className="text-gray-500">ECPay 접수</dt>
            <dd className="text-right">
              {LOGISTICS_CHANNEL_LABEL[registration.channel]} ·{" "}
              {PARCEL_REGISTRATION_STATUS_LABEL[registration.status]}
              {registration.failureMessage && (
                <span className="block text-red-600">
                  {registration.failureMessage}
                </span>
              )}
            </dd>
          </div>
        )}
        {!registration &&
          logistics?.channels
            .filter((channel) => !channel.isAvailable)
            .map((channel) => (
              <div className="flex justify-between gap-2" key={channel.channel}>
                <dt className="text-gray-500">
                  {LOGISTICS_CHANNEL_LABEL[channel.channel]}
                </dt>
                <dd className="text-gray-500">
                  {channel.unavailableReason
                    ? PARCEL_FAILURE_LABEL[channel.unavailableReason]
                    : "접수 불가"}
                </dd>
              </div>
            ))}
        {parcel.deliveredAt && (
          <div className="flex justify-between gap-2">
            <dt className="text-gray-500">수령 시각</dt>
            <dd className="tabular-nums">
              {formatTaipeiDateTime(parcel.deliveredAt)}
            </dd>
          </div>
        )}
        {parcel.confirmsAt && (
          <div className="flex justify-between gap-2">
            <dt className="text-gray-500">자동 구매확정</dt>
            <dd className="tabular-nums">
              {formatTaipeiDateTime(parcel.confirmsAt)}
            </dd>
          </div>
        )}
      </dl>

      {/* 저장 뒤 상세가 다시 오면 입력칸을 새 값으로 맞춘다 */}
      <ParcelStatusForm
        key={`status-${parcel.status}-${parcel.deliveredAt}`}
        logistics={logistics}
        parcel={parcel}
      />
      <ParcelTrackingForm
        key={`tracking-${parcel.carrier}-${parcel.trackingNo}-${logistics?.isConfirmationHeld}`}
        logistics={logistics}
        parcel={parcel}
      />
      <ParcelEvents events={events} />
    </li>
  );
}

/** 박스 목록. 박스를 만들면 주문 배송 단계는 가장 뒤처진 박스로 계산된다 */
export function ParcelListSection({ detail }: DetailProps) {
  const { parcels } = detail.order;
  const [deleteTarget, setDeleteTarget] = useState<AdminOrderParcel | null>(
    null,
  );
  const { mutate, isPending } = useAdminOrderParcelDeleteMutation();

  if (parcels.length === 0) return null;

  const deleteParcel = () => {
    if (!deleteTarget) return;
    mutate(deleteTarget.parcelId, {
      onSuccess: () => {
        toast.success(`박스 ${deleteTarget.boxNo}를 지웠습니다.`);
        setDeleteTarget(null);
      },
      onError: (error) =>
        toast.error(
          getServerFirstErrorMessage(error, "박스를 지우지 못했습니다.", {
            409: "이미 운송사에 넘긴 박스는 지울 수 없습니다.",
          }),
        ),
    });
  };

  return (
    <Section title={`박스 ${parcels.length}개`}>
      <ul className="grid gap-2">
        {parcels.map((parcel) => (
          <ParcelCard
            detail={detail}
            key={parcel.parcelId}
            onDelete={setDeleteTarget}
            parcel={parcel}
          />
        ))}
      </ul>
      <p className="mt-2 text-xs leading-relaxed text-gray-500">
        수령을 잘못 눌렀으면 배송 시작으로 되돌립니다. 받은 뒤 파손·이상이
        확인되면 파손·배송 이상으로 바꿉니다 — 수령일은 남고 자동 구매확정만
        멈춥니다.
      </p>

      <OrderConfirmDialog
        confirmLabel="박스 삭제"
        description="담긴 상품은 담지 않은 상품으로 돌아갑니다. ECPay 에 접수한 박스라면 배송 접수 화면에서 접수를 먼저 취소해 주세요."
        destructive
        isPending={isPending}
        onClose={() => setDeleteTarget(null)}
        onConfirm={deleteParcel}
        open={deleteTarget !== null}
        title={`박스 ${deleteTarget?.boxNo ?? ""}를 지울까요?`}
      />
    </Section>
  );
}

const getApiBaseUrl = () =>
  import.meta.env.VITE_API_BASE_URL ??
  import.meta.env.VITE_ADMIN_API_BASE_URL ??
  "https://api-dev.seoulmoment.com.tw";

/** 편의점 수령 매장. 전자지도에서 같은 브랜드의 다른 매장을 고르면 바꿀 수 있다 */
export function CvsStoreSection({ detail }: DetailProps) {
  const { order } = detail;
  const store = order.shipping.cvsStore;
  if (order.shipping.shippingType !== "CVS" || !store) return null;

  const chain = toCvsChain(store.logisticsSubType);

  const openMap = () => {
    if (!chain) return;
    const returnUrl = new URL(window.location.pathname, window.location.origin);
    returnUrl.searchParams.set(CVS_RETURN_ORDER_PARAM, String(order.orderId));
    window.location.assign(
      buildCvsMapUrl({
        apiBaseUrl: getApiBaseUrl(),
        chain,
        returnUrl: returnUrl.toString(),
      }),
    );
  };

  return (
    <Section
      action={
        chain && (
          <CompactButton onClick={openMap} size="sm" variant="outline">
            수령 매장 바꾸기
          </CompactButton>
        )
      }
      title="수령 매장"
    >
      <p className="text-sm text-gray-900">
        {store.storeName} ({store.storeId})
      </p>
      <p className="text-xs text-gray-500">{store.storeAddress}</p>
      <Hint>
        같은 편의점 브랜드만 고를 수 있습니다. 이미 접수한 박스는 ECPay 에
        변경을 요청하고, 실패한 박스가 출고 전이면 접수를 취소하고 다시
        접수합니다.
      </Hint>
    </Section>
  );
}
