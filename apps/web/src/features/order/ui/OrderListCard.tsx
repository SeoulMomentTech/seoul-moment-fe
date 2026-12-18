import { ChevronRightIcon, PackageIcon } from "lucide-react";

import { useTranslations } from "next-intl";

import { cn } from "@shared/lib/style";
import { toNTCurrency } from "@shared/lib/utils";
import type {
  UserOrderItem,
  UserOrderListItem,
  UserOrderParcel,
} from "@shared/services/userOrder";
import { BaseImage } from "@shared/ui/base-image";

import { Link } from "@/i18n/navigation";

import { formatTaipeiDateTime } from "@entities/payment";

import { OrderCancelRequestedBadge } from "./OrderCancelRequestedBadge";
import { OrderDeliveryProgress } from "./OrderDeliveryProgress";
import { showsCancelRequestedBadge } from "../model/orderCancel";
import { ORDER_STATUS_TONE } from "../model/orderDetail";
import { showsDeliveryProgress } from "../model/orderList";
import { getItemParcelStatuses } from "../model/orderRequest";

/**
 * 주문 상품 한 줄. 이름·가격·이미지 모두 주문 시점 스냅샷이라 상품 API 로 다시 조회하지 않는다.
 * 카드 전체가 상세로 가는 링크라 줄 안에는 상품 링크를 두지 않는다.
 */
function OrderListItemRow({
  item,
  parcels,
}: {
  item: UserOrderItem;
  parcels: ReadonlyArray<UserOrderParcel>;
}) {
  const t = useTranslations();
  // 상품마다 다른 박스에 실릴 수 있어 상태를 상품 옆에 둔다. 여러 박스면 박스마다 수량을 붙인다
  const statuses = getItemParcelStatuses(item.orderItemId, parcels);
  const statusText =
    statuses.length === 1
      ? statuses[0].statusLabel
      : statuses
          .map(
            ({ quantity, statusLabel }) =>
              `${t("order_item_count", { count: quantity })} ${statusLabel}`,
          )
          .join(" · ");
  const status = [
    statusText,
    item.canceledQuantity
      ? t("order_item_canceled", { count: item.canceledQuantity })
      : "",
    item.returnedQuantity
      ? t("order_item_returned", { count: item.returnedQuantity })
      : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="flex items-start gap-4">
      {item.imageUrl ? (
        <BaseImage
          alt=""
          className="size-20 shrink-0 border border-black/[0.07] object-cover max-sm:size-16"
          height={80}
          src={item.imageUrl}
          unoptimized
          width={80}
        />
      ) : (
        <span className="flex size-20 shrink-0 items-center justify-center bg-black/5 max-sm:size-16">
          <PackageIcon aria-hidden className="size-6 text-black/30" />
        </span>
      )}

      <div className="grid min-w-0 flex-1 gap-1">
        <p className="text-body-2 max-sm:text-body-3 truncate font-semibold">
          {item.productName}
        </p>
        <p className="text-body-4 text-neutral">
          {item.optionText && `${item.optionText} · `}
          {t("quantity")} {item.quantity}
        </p>
        {/* 출고처를 입력하기 전에 들어온 주문은 dispatch 가 null 이다 */}
        {item.dispatch?.label && (
          <p className="text-body-4 text-neutral">{item.dispatch.label}</p>
        )}
        {status && <p className="text-body-4 font-semibold">{status}</p>}
        <p className="text-body-3 tabular-nums">
          {t("amount_per_item", {
            amount: toNTCurrency(item.unitDiscountPrice),
          })}
        </p>
      </div>
    </li>
  );
}

/** 주문내역 카드 한 장. 누르면 주문 상세로 간다. 총액은 상세에서만 보여준다 */
export function OrderListCard({ order }: { order: UserOrderListItem }) {
  return (
    <li>
      <Link
        className="group grid gap-4 border border-black/10 p-5 transition-colors hover:border-black/30 max-sm:p-4"
        href={`/mypage/order/${order.orderId}`}
      >
        <div className="flex items-start gap-2">
          <p className="text-body-5 text-neutral min-w-0 flex-1 py-0.5 font-mono tabular-nums">
            {order.orderNumber} · {formatTaipeiDateTime(order.orderedAt)}
          </p>

          {/* 취소 접수는 결제 상태와 따로 간다. 진행바에 섞지 않고 상태 배지 옆에 붙인다 */}
          <div className="flex shrink-0 flex-wrap justify-end gap-1.5 max-sm:flex-col max-sm:items-end">
            {showsCancelRequestedBadge(
              order.status,
              order.cancellationRequested,
            ) && (
              <OrderCancelRequestedBadge className="text-body-5 px-2.5 py-0.5" />
            )}
            <span
              className={`text-body-5 ${cn(
                "rounded-full px-2.5 py-0.5 font-semibold",
                ORDER_STATUS_TONE[order.status],
              )}`}
            >
              {order.statusLabel}
            </span>
          </div>

          {/* 상품이 아니라 주문 상세로 간다는 표시라 상품 줄이 아닌 머리에 둔다 */}
          <ChevronRightIcon
            aria-hidden
            className="-mr-1 mt-0.5 size-5 shrink-0 text-black/30 transition-colors group-hover:text-black"
          />
        </div>

        {showsDeliveryProgress(order.status) && (
          <OrderDeliveryProgress
            label={order.deliveryStageLabel}
            step={order.deliveryStep}
          />
        )}

        <ul className="grid gap-4">
          {order.items.map((item) => (
            <OrderListItemRow
              item={item}
              key={item.orderItemId}
              parcels={order.parcels}
            />
          ))}
        </ul>
      </Link>
    </li>
  );
}
