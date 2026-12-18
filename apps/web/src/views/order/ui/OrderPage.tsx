"use client";

import { useMemo } from "react";

import { ShoppingCartIcon } from "lucide-react";

import { useTranslations } from "next-intl";

import AuthOnly from "@shared/lib/components/AuthOnly";
import { cn } from "@shared/lib/style";
import { Empty } from "@shared/ui/empty";
import FixedBox from "@shared/ui/fixed-box";

import { Link } from "@/i18n/navigation";

import { useOrderSource } from "@entities/order";
import { toProductNameMap } from "@entities/shipping";
import { useGetUserInfoQuery, useGetUserProfileQuery } from "@entities/user";
import {
  getCvsChainLabel,
  getSelectedBoxCount,
  OrderAmountRows,
  OrderBar,
  OrderInvoiceSection,
  OrderItemList,
  OrderPaymentSection,
  OrderPaymentWaiting,
  OrderSection,
  OrderShippingSection,
  OrderStockShortage,
  OrderSummary,
  toOrderAmounts,
  useOrderCvsReturn,
  useOrderInvoice,
  useOrderItems,
  useOrderShipping,
  useOrderSubmit,
} from "@features/order";
import { Button, Skeleton } from "@seoul-moment/ui";

function OrderSkeleton() {
  return (
    <div className="grid gap-4 pt-5">
      <Skeleton className="h-7 w-40" />
      {Array.from({ length: 2 }).map((_, index) => (
        <div className="flex gap-3" key={`order-skeleton-${index + 1}`}>
          <Skeleton className="size-20 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** 주문할 것이 없을 때. 장바구니를 거치지 않고 들어온 경우도 여기로 온다 */
function OrderEmpty({ description }: { description: string }) {
  const t = useTranslations();

  return (
    <div className="py-18 grid justify-items-center gap-5 max-sm:py-12">
      <Empty
        description={description}
        icon={
          <ShoppingCartIcon
            className="size-10 text-black/20"
            strokeWidth={1.6}
          />
        }
      />
      <Button asChild className="h-11 rounded-sm px-6" variant="outline">
        <Link href="/cart">{t("go_to_cart")}</Link>
      </Button>
    </div>
  );
}

export function OrderPage() {
  const t = useTranslations();

  const { data: profile } = useGetUserProfileQuery();
  const { data: userInfo } = useGetUserInfoQuery();

  // 주문 대상은 URL 이 들고 있다. 전자지도에서 돌아온 직후에는 URL 에 토큰만 있고 대상이
  // 없어, 복귀 훅이 draft 의 주문서로 옮기는 동안 잠깐 비어 있다.
  const source = useOrderSource();
  const { isRedirecting } = useOrderCvsReturn(source);

  // 배송 훅보다 먼저 — 지도에서 돌아온 draft 복원이 배송 훅 안에서 돌면서 발표 입력도 되돌린다
  const invoice = useOrderInvoice();
  const invoiceDraft = useMemo(
    () => ({
      getDraft: invoice.getDraft,
      restoreDraft: invoice.restoreDraft,
    }),
    [invoice.getDraft, invoice.restoreDraft],
  );
  const shipping = useOrderShipping({
    profile,
    userInfo,
    source,
    invoice: invoiceDraft,
  });

  // 라인도 금액도 미리보기 응답에서 읽는다.
  const {
    groups,
    itemCount,
    preview,
    isPending,
    isError,
    isRecalculating,
    hasNoSelection,
    refetch: refetchPreview,
  } = useOrderItems({ source, previewShipping: shipping.previewShipping });

  const submit = useOrderSubmit({
    source,
    preview,
    paymentMethod: shipping.paymentMethod,
    submitShipping: shipping.submitShipping,
    invoice,
    onStoreExpired: shipping.cvs.expireStore,
    onPreviewStale: () => void refetchPreview(),
    getFreshPreview: async () => (await refetchPreview()).data,
  });

  const shippingOptions = preview?.shippingOptions ?? [];
  const productNames = useMemo(
    () => toProductNameMap(preview?.brandGroups ?? []),
    [preview?.brandGroups],
  );
  const isShippingFixed = preview != null && !preview.isShippingEstimated;

  const canSubmit =
    shipping.isValid &&
    invoice.isSubmittable &&
    !submit.isSubmitting &&
    !preview?.shippingUnavailableReason;

  const cvsStore =
    shipping.shippingMethod === "CVS" ? shipping.cvs.store : undefined;

  const regionLabel = !isShippingFixed
    ? null
    : `${
        cvsStore
          ? `${getCvsChainLabel(cvsStore.chain)} ${cvsStore.storeName}`
          : `${shipping.city} ${shipping.district}`
      } · ${t(preview.isRemoteIsland ? "remote_island" : "main_island")}`;

  // 미리보기가 오기 전에는 스켈레톤이라 금액을 그리지 않는다
  const amounts = preview && {
    ...toOrderAmounts(preview),
    boxCount: getSelectedBoxCount(
      shippingOptions,
      shipping.shippingMethod,
      cvsStore?.chain,
    ),
    regionLabel,
    isRecalculating,
  };

  return (
    <AuthOnly>
      <div
        className={cn(
          // 헤더가 fixed 라 그보다 큰 상단 패딩이 필요하다 (장바구니·상품상세 관행)
          "pt-26.5 pb-15 mx-auto w-full max-w-7xl px-5",
          "max-sm:pb-30 max-sm:pt-19",
        )}
      >
        <h1
          className={cn(
            "text-title-3 max-sm:text-title-4 mb-5 font-bold tracking-[-0.02em]",
          )}
        >
          {t("order_sheet")}
        </h1>

        {isRedirecting ? (
          <OrderSkeleton />
        ) : hasNoSelection ? (
          <OrderEmpty description={t("order_no_selection")} />
        ) : isPending ? (
          <OrderSkeleton />
        ) : isError ? (
          <OrderEmpty description={t("please_try_again")} />
        ) : !amounts || !groups.length ? (
          <OrderEmpty description={t("order_items_unavailable")} />
        ) : submit.external ? (
          <OrderPaymentWaiting
            external={submit.external}
            isRetrying={submit.isRetrying}
            onRetry={submit.retryPayment}
          />
        ) : (
          <>
            <div
              className={cn(
                "grid grid-cols-[minmax(0,1fr)_360px] items-start gap-10",
                "max-lg:grid-cols-1 max-lg:gap-8",
              )}
            >
              <div>
                <OrderSection
                  badge={String(itemCount)}
                  title={t("order_items")}
                >
                  <OrderItemList groups={groups} isBoxFee={amounts.isBoxFee} />
                </OrderSection>

                <OrderSection title={t("shipping_address")}>
                  <OrderShippingSection
                    canUseDefault={shipping.canUseDefault}
                    cvs={shipping.cvs}
                    form={shipping.form}
                    isRecalculating={isRecalculating}
                    onCityChange={shipping.handleCityChange}
                    onDistrictChange={shipping.handleDistrictChange}
                    onShippingMethodChange={shipping.setShippingMethod}
                    onUseDefaultChange={shipping.setUseDefaultShipping}
                    productNames={productNames}
                    shippingMethod={shipping.shippingMethod}
                    shippingOptions={shippingOptions}
                    useDefaultShipping={shipping.useDefaultShipping}
                  />
                </OrderSection>

                <OrderSection
                  description={t("invoice_auto_issue_note")}
                  title={t("invoice_section_title")}
                >
                  <OrderInvoiceSection invoice={invoice} />
                </OrderSection>

                <OrderSection title={t("payment_method")}>
                  <OrderPaymentSection
                    onChange={shipping.setPaymentMethod}
                    value={shipping.paymentMethod}
                  />
                </OrderSection>

                {/* 모바일에서는 금액 내역이 본문에 온다 — 하단 바만으로는 배송비를 볼 수 없다 */}
                <OrderSection
                  className="hidden max-sm:block"
                  title={t("payment_amount")}
                >
                  <OrderAmountRows {...amounts} />
                  {submit.stockShortage && source && (
                    <OrderStockShortage
                      className="mt-4"
                      groups={groups}
                      shortage={submit.stockShortage}
                      source={source}
                    />
                  )}
                </OrderSection>
              </div>

              <div className="top-19 sticky grid gap-4 max-sm:hidden">
                {submit.stockShortage && source && (
                  <OrderStockShortage
                    groups={groups}
                    shortage={submit.stockShortage}
                    source={source}
                  />
                )}
                <OrderSummary
                  {...amounts}
                  canSubmit={canSubmit}
                  isSubmitting={submit.isSubmitting}
                  onSubmit={() => void submit.submit()}
                />
              </div>
            </div>

            <FixedBox
              className="left-0 z-10 hidden max-sm:block"
              direction="bottom"
            >
              <OrderBar
                canSubmit={canSubmit}
                isSubmitting={submit.isSubmitting}
                onSubmit={() => void submit.submit()}
                totalAmount={amounts.totalAmount}
              />
            </FixedBox>
          </>
        )}
      </div>
    </AuthOnly>
  );
}
