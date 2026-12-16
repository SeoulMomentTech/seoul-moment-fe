import { useState } from "react";

import { Copy, X } from "lucide-react";

import { CompactButton } from "@shared/components/compact-form";
import { PaymentAttemptTable } from "@shared/components/payment-attempt-table";
import { getMainTradeNo } from "@shared/constants/payment";
import useCopyToClipBoard from "@shared/hooks/useCopyToClipBoard";
import type {
  AdminOrderId,
  AdminOrderListItem,
  GetAdminOrderDetailResponse,
} from "@shared/services/order";
import { EMPTY_VALUE, formatCurrency } from "@shared/utils/format";
import { toast } from "sonner";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  cn,
} from "@seoul-moment/ui";

import { TIMER_BADGE_CLASS } from "../constants";
import { useAdminOrderDetailQuery } from "../hooks";
import { OrderDeliveryTab } from "./OrderDeliveryTab";
import { Row, Section } from "./OrderDetailParts";
import { OrderEventsTab } from "./OrderEventsTab";
import { OrderRefundTab } from "./OrderRefundTab";
import { OrderTimerBadge } from "./OrderTimerBadge";
import { canStartEarlyPurchase } from "../lib/purchase";
import { formatTaipeiDateTime } from "../lib/taipeiDate";

export type OrderDrawerTab =
  | "order"
  | "purchase"
  | "delivery"
  | "refund"
  | "events";

interface OrderDrawerProps {
  orderId: AdminOrderId | null;
  now: number;
  onClose(): void;
  onStartPurchase(timer: AdminOrderListItem): void;
  /** 열 때 보일 탭. 취소/환불 내역에서는 취소·환불 탭으로 연다 */
  initialTab?: OrderDrawerTab;
}

/**
 * 주문 상세 드로어. 표는 그대로 두고 오른쪽에서 열려 검색·페이지·스크롤이 유지된다.
 */
export function OrderDrawer({
  orderId,
  now,
  onClose,
  onStartPurchase,
  initialTab = "order",
}: OrderDrawerProps) {
  const { data, dataUpdatedAt, isLoading } = useAdminOrderDetailQuery(orderId);
  const detail = data?.data;

  return (
    <Drawer
      direction="right"
      onOpenChange={(open) => !open && onClose()}
      open={orderId !== null}
    >
      <DrawerContent className="w-full overflow-y-auto overflow-x-hidden rounded-none bg-white data-[vaul-drawer-direction=right]:sm:max-w-xl">
        {isLoading || !detail ? (
          <DrawerSkeleton />
        ) : (
          <DrawerBody
            detail={detail}
            initialTab={initialTab}
            // 다른 주문을 열면 탭을 처음 탭으로 되돌린다
            key={detail.order.orderId}
            now={now}
            onClose={onClose}
            onStartPurchase={onStartPurchase}
            receivedAt={dataUpdatedAt}
          />
        )}
      </DrawerContent>
    </Drawer>
  );
}

function DrawerSkeleton() {
  return (
    <div className="grid gap-4 p-6">
      <DrawerTitle className="sr-only">주문 상세 불러오는 중</DrawerTitle>
      <Skeleton className="h-6 w-56" rounded />
      <Skeleton className="h-20 w-full" rounded />
      <Skeleton className="h-40 w-full" rounded />
    </div>
  );
}

function DrawerBody({
  detail,
  receivedAt,
  now,
  onClose,
  onStartPurchase,
  initialTab,
}: {
  detail: GetAdminOrderDetailResponse;
  receivedAt: number;
  now: number;
  onClose(): void;
  onStartPurchase(timer: AdminOrderListItem): void;
  initialTab: OrderDrawerTab;
}) {
  const { order, payments, purchase, timer } = detail;
  // 박스 수가 없으면 새 요금 전 주문이라 배송비를 나누지 않고 한 줄로 적는다
  const isBoxFeeOrder = Boolean(order.shippingBoxCount);
  const { copy } = useCopyToClipBoard();
  const [tab, setTab] = useState<OrderDrawerTab>(initialTab);

  const tradeNo = getMainTradeNo(payments);

  const handleCopy = async (text: string, message: string) => {
    if (await copy(text)) {
      toast.success(message);
    }
  };

  const canEarly = !timer.canStartPurchase && canStartEarlyPurchase(timer);

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-gray-200 bg-white px-6 py-4">
        <DrawerTitle className="text-lg font-semibold text-gray-900">
          {order.orderNumber}
        </DrawerTitle>
        <button
          aria-label="주문번호 복사"
          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          onClick={() =>
            handleCopy(order.orderNumber, "주문번호를 복사했습니다.")
          }
          type="button"
        >
          <Copy className="size-4" />
        </button>
        <DrawerDescription className="sr-only">
          주문 상세와 한국 발주
        </DrawerDescription>
        <button
          aria-label="닫기"
          className="ml-auto rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
          onClick={onClose}
          type="button"
        >
          <X className="size-5" />
        </button>
      </header>

      <div className="grid gap-5 p-6">
        <section
          className={cn(
            "rounded-lg px-4 py-3",
            TIMER_BADGE_CLASS[timer.timerState],
          )}
        >
          <OrderTimerBadge now={now} receivedAt={receivedAt} timer={timer} />
          <p className="mt-1 text-sm font-medium">{timer.timerStateLabel}</p>
          <p className="mt-0.5 text-xs opacity-80">
            발주 가능 시각 {formatTaipeiDateTime(timer.readyAt)} (Asia/Taipei)
          </p>
        </section>

        <div className="flex flex-wrap gap-2">
          {canEarly ? (
            <CompactButton
              onClick={() => onStartPurchase(timer)}
              variant="outline"
            >
              조기 발주 (사유 입력)
            </CompactButton>
          ) : (
            <CompactButton
              disabled={!timer.canStartPurchase}
              onClick={() => onStartPurchase(timer)}
            >
              {purchase.purchaseStatus === "ORDERED"
                ? "발주 완료"
                : "한국 발주 시작"}
            </CompactButton>
          )}
          <CompactButton onClick={() => setTab("refund")} variant="outline">
            취소/환불 관리
            {detail.cancellation.requestedAt && (
              <span className="ml-1 rounded bg-pink-100 px-1 text-xs text-pink-700">
                접수
              </span>
            )}
          </CompactButton>
        </div>

        <Tabs
          onValueChange={(value) => setTab(value as OrderDrawerTab)}
          value={tab}
        >
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="order">주문 정보</TabsTrigger>
            <TabsTrigger value="purchase">발주·매입</TabsTrigger>
            <TabsTrigger value="delivery">통관·배송</TabsTrigger>
            <TabsTrigger value="refund">취소·환불</TabsTrigger>
            <TabsTrigger value="events">작업 이력</TabsTrigger>
          </TabsList>

          <TabsContent className="grid gap-5 pt-3" value="order">
            <Section title="상품">
              <ul className="grid gap-3">
                {order.items.map((item) => (
                  <li className="flex gap-3" key={item.orderItemId}>
                    <img
                      alt=""
                      className="size-14 shrink-0 rounded border border-gray-100 object-cover"
                      src={item.imageUrl}
                    />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="text-xs text-gray-500">{item.brandName}</p>
                      <p className="truncate font-medium text-gray-900">
                        {item.productName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.optionText} · {item.quantity}개
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-medium tabular-nums">
                      {formatCurrency(item.totalPrice)}
                    </p>
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="가격 내역">
              <dl className="grid gap-1.5 text-sm">
                <Row label="상품 합계">
                  {formatCurrency(order.totalProductAmount)}
                </Row>
                {/* 주문 시점 스냅샷이다. 0 이면 줄을 숨긴다 */}
                {order.internationalDiscount > 0 && (
                  <Row label="국제배송비 지원 할인">
                    <span className="text-green-700">
                      −{formatCurrency(order.internationalDiscount)}
                    </span>
                  </Row>
                )}
                {isBoxFeeOrder && order.koreaShippingFee > 0 && (
                  <Row label="한국배송비">
                    {formatCurrency(order.koreaShippingFee)}
                  </Row>
                )}
                <Row
                  label={
                    isBoxFeeOrder
                      ? `대만 국내 배송비 (${order.shippingBoxCount}박스)`
                      : "배송비"
                  }
                >
                  {formatCurrency(
                    isBoxFeeOrder
                      ? order.domesticShippingFee
                      : order.shippingFee,
                  )}
                  {order.isRemoteIsland && (
                    <span className="ml-1 text-xs text-gray-500">
                      (외곽 섬)
                    </span>
                  )}
                </Row>
                <div className="mt-1 border-t border-gray-200 pt-2">
                  <Row label="최종 결제액" strong>
                    {formatCurrency(order.totalAmount)}
                  </Row>
                </div>
              </dl>
            </Section>

            <Section title="배송지">
              <dl className="grid gap-1.5 text-sm">
                <Row label="받는 분">{order.shipping.recipientName}</Row>
                <Row label="연락처">{order.shipping.phone}</Row>
                {order.shipping.shippingType === "CVS" &&
                order.shipping.cvsStore ? (
                  <Row label="편의점 픽업">
                    {order.shipping.cvsStore.storeName}
                    <p className="text-xs text-gray-500">
                      {order.shipping.cvsStore.storeAddress}
                    </p>
                  </Row>
                ) : (
                  <Row label="주소">
                    {[
                      order.shipping.postalCode,
                      order.shipping.city,
                      order.shipping.district,
                      order.shipping.detailAddress,
                    ]
                      .filter(Boolean)
                      .join(" ") || EMPTY_VALUE}
                  </Row>
                )}
                {order.shipping.requestMessage && (
                  <Row label="요청사항">{order.shipping.requestMessage}</Row>
                )}
              </dl>
            </Section>

            <Section title="결제 · 발표">
              <dl className="grid gap-1.5 text-sm">
                <Row label="결제 수단">
                  {/* 서버가 만든 문구다. 실제 결제수단까지 들어 있어 덧붙이지 않는다 */}
                  {order.paymentMethodLabel}
                </Row>
                <Row label="거래번호">
                  {tradeNo ? (
                    <span className="inline-flex items-center gap-1">
                      {tradeNo}
                      <button
                        aria-label="거래번호 복사"
                        className="rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        onClick={() =>
                          handleCopy(tradeNo, "거래번호를 복사했습니다.")
                        }
                        type="button"
                      >
                        <Copy className="size-3.5" />
                      </button>
                    </span>
                  ) : (
                    EMPTY_VALUE
                  )}
                </Row>
                <Row label="주문 상태">{order.statusLabel}</Row>
                <Row label="결제일시">{formatTaipeiDateTime(order.paidAt)}</Row>
                <Row label="배송 단계">
                  {order.deliveryStageLabel} · {order.deliveryStep}/6
                </Row>
                <Row label="발표번호">
                  {order.invoice?.invoiceNo ?? EMPTY_VALUE}
                </Row>
              </dl>
            </Section>

            {payments.length > 0 && (
              <Section title={`결제 시도 ${payments.length}건`}>
                <PaymentAttemptTable
                  attempts={payments}
                  className="w-full"
                  formatTime={formatTaipeiDateTime}
                />
              </Section>
            )}
          </TabsContent>

          <TabsContent className="pt-3" value="purchase">
            <Section title="발주 확인">
              <dl className="grid gap-1.5 text-sm">
                <Row label="발주 상태">
                  {purchase.purchaseStatus === "ORDERED"
                    ? "발주 완료"
                    : "미발주"}
                </Row>
                <Row label="발주 시각">
                  {formatTaipeiDateTime(purchase.supplierOrderedAt)}
                </Row>
                <Row label="공급처 발주번호">
                  {purchase.supplierOrderNo ?? EMPTY_VALUE}
                </Row>
                <Row label="조기 발주 사유">
                  {purchase.purchaseOverrideReason ?? EMPTY_VALUE}
                </Row>
                <Row label="처리 관리자 ID">
                  {purchase.purchasedByAdminId ?? EMPTY_VALUE}
                </Row>
              </dl>
            </Section>
          </TabsContent>

          <TabsContent className="pt-3" value="delivery">
            <OrderDeliveryTab detail={detail} />
          </TabsContent>

          <TabsContent className="pt-3" value="refund">
            <OrderRefundTab detail={detail} />
          </TabsContent>

          <TabsContent className="pt-3" value="events">
            <OrderEventsTab events={detail.events} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
