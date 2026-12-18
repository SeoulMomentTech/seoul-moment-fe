"use client";

import { useTranslations } from "next-intl";

import type { GetUserOrderDetailRes } from "@shared/services/userOrder";

import { formatTaipeiDate } from "@entities/payment";

import { OrderSection } from "./OrderSection";

/**
 * 박스별 배송. 상태 문구는 서버가 번역한 statusLabel 을 그대로 쓴다. 반품 마감은 자동 구매확정
 * 시각(대만 0시)의 1초 전 날짜로 "그날까지"라고 적는다. 박스가 없으면 그리지 않는다.
 */
export function OrderParcelList({
  order,
}: {
  order: Pick<GetUserOrderDetailRes, "items" | "parcels">;
}) {
  const t = useTranslations();

  if (order.parcels.length === 0) return null;

  const nameOf = (orderItemId: number) =>
    order.items.find((item) => item.orderItemId === orderItemId)?.productName ??
    "";

  return (
    <OrderSection
      badge={String(order.parcels.length)}
      title={t("order_parcel_section")}
    >
      <ul className="grid gap-3 sm:grid-cols-2">
        {order.parcels.map((parcel) => (
          <li
            className="grid content-start gap-2 rounded-sm border border-black/10 px-4 py-3"
            key={parcel.parcelId}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-body-4 font-semibold">
                {t("order_box_no", { no: parcel.boxNo })}
              </span>
              <span className="text-body-5 rounded-full bg-black/5 px-2.5 py-0.5 font-semibold">
                {parcel.statusLabel}
              </span>
            </div>

            <ul className="grid gap-0.5">
              {parcel.items.map((item) => (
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

            {(parcel.trackingNo || parcel.deliveredAt || parcel.confirmsAt) && (
              <dl className="text-body-5 grid gap-0.5 border-t border-black/10 pt-2">
                {parcel.trackingNo && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-neutral">{t("order_tracking_no")}</dt>
                    <dd className="font-mono tabular-nums">
                      {[parcel.carrier, parcel.trackingNo]
                        .filter(Boolean)
                        .join(" ")}
                    </dd>
                  </div>
                )}
                {parcel.deliveredAt && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-neutral">{t("order_delivered_at")}</dt>
                    <dd className="tabular-nums">
                      {formatTaipeiDate(parcel.deliveredAt)}
                    </dd>
                  </div>
                )}
                {parcel.confirmsAt && (
                  <p className="font-semibold">
                    {t("order_return_until", {
                      date: formatTaipeiDate(parcel.confirmsAt, {
                        endOfDay: true,
                      }),
                    })}
                  </p>
                )}
              </dl>
            )}
          </li>
        ))}
      </ul>
    </OrderSection>
  );
}
