import type { ReactNode } from "react";

import { HTTPError } from "ky";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useUserAuthStore } from "@shared/lib/hooks/useUserAuthStore";

import ko from "@/i18n/messages/ko.json";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import { OrderDetail } from "./OrderDetail";

const getUserOrderDetail = vi.fn();
const postUserOrderPayment = vi.fn();
const postUserOrderCancelPreview = vi.fn();
const postUserOrderCancel = vi.fn();
const postUserOrderReturn = vi.fn();
vi.mock("@shared/services/userOrder", async (importOriginal) => ({
  ...(await importOriginal<typeof UserOrderService>()),
  getUserOrderDetail: ({ orderId }: { orderId: number }) =>
    getUserOrderDetail(orderId),
  postUserOrderPayment: (req: unknown) => postUserOrderPayment(req),
  postUserOrderCancelPreview: (req: unknown) => postUserOrderCancelPreview(req),
  postUserOrderCancel: (req: unknown) => postUserOrderCancel(req),
  postUserOrderReturn: (req: unknown) => postUserOrderReturn(req),
}));

// eslint-disable-next-line import/order
import type * as UserOrderService from "@shared/services/userOrder";

vi.mock("../model/paymentWindow", () => ({
  openPaymentTab: () => null,
  openPaymentWindow: vi.fn().mockResolvedValue("same-tab"),
}));

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={`/ko${href}`}>{children}</a>
  ),
}));

vi.mock("next/navigation", () => ({ useParams: () => ({ locale: "ko" }) }));

const base = {
  orderId: 481,
  orderNumber: "SM-20261106-000011",
  status: "PAID",
  paymentMethod: "ECPAY",
  paymentMethodLabel: "ECPay (신용카드)",
  totalProductAmount: 1470,
  shippingFee: 60,
  koreaShippingFee: 0,
  domesticShippingFee: 60,
  shippingBoxCount: null,
  isRemoteIsland: false,
  freeShippingThreshold: 1500,
  totalAmount: 1530,
  orderedAt: "2026-11-06T07:05:00Z",
  paidAt: "2026-11-06T07:09:00Z",
  payment: {
    paymentId: 13,
    method: "ECPAY",
    status: "PAID",
    amount: 1530,
    pgPaymentType: "Credit_CreditCard",
    paidAt: "2026-11-06T07:09:00Z",
  },
  invoice: {
    type: "MOBILE_BARCODE",
    status: "ISSUED",
    carrierNum: "/ABC1234",
    invoiceNo: "LY74004967",
  },
  items: [
    {
      orderItemId: 1,
      productItemId: 10,
      brandId: 7,
      brandName: "MUCENT",
      productName: "크롭 가디건",
      optionText: "블랙 / FREE",
      imageUrl: "https://img/1.jpg",
      unitPrice: 1470,
      unitDiscountPrice: 1470,
      quantity: 1,
      totalPrice: 1470,
      dispatch: null,
      canceledQuantity: 0,
      returnedQuantity: 0,
      confirmedQuantity: 0,
      requestedQuantity: 0,
      cancelableQuantity: 0,
      cancelKind: null,
      returnableQuantity: 0,
      returnKind: null,
    },
  ],
  requests: [],
  confirmsAt: null,
  parcels: [],
  shipping: {
    shippingType: "HOME",
    recipientName: "李佳蓉",
    phone: "+886912345678",
    postalCode: "110",
    city: "臺北市",
    district: "信義區",
    detailAddress: "松高路 11號 5樓",
  },
};

// 새 키는 로케일 동기화 전이라 여기서 채운다
const messages = {
  ...ko,
  shipping_box_count: "{count}박스",
  order_item_count: "{count}개",
  order_item_canceled: "취소 {count}개",
  order_item_returned: "반품 {count}개",
  order_item_requested: "접수 중 {count}개",
  order_box_no: "박스 {no}",
  order_parcel_section: "배송",
  order_tracking_no: "운송장",
  order_delivered_at: "수령일",
  order_return_until: "{date}까지 반품 신청",
  order_return_title: "반품 신청",
  order_issue_title: "상품 문제 접수",
  order_return_received_hint: "확인한 뒤 연락드릴게요",
  order_cancel_instant_hint: "신청하면 바로 취소되고 환불이 시작돼요",
  order_cancel_amount_changed: "환불 금액이 바뀌었어요. 다시 확인해 주세요",
  order_cancel_submit_amount: "{amount} 환불받고 취소",
  order_refund_preview_title: "돌려받을 금액",
  order_refund_expected: "환불 예정",
  order_request_history: "취소 · 반품 내역",
  order_request_reviewing: "확인 중",
  order_request_closed: "접수 종료",
  order_cancel_completed: "취소 완료",
  order_return_completed: "반품 완료",
  order_request_reason_label: "사유",
  order_request_reason_none: "선택 안 함",
};

const ok = (data: object) => ({ result: true, data });

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    <NextIntlClientProvider locale="ko" messages={messages}>
      {children}
    </NextIntlClientProvider>
  </QueryClientProvider>
);

describe("OrderDetail", () => {
  beforeEach(() => {
    useUserAuthStore.setState({ id: 1, isAuthenticated: true });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("주문번호·상태·주문 일시(대만 시각)·상품·택배 주소·결제·발표·금액을 그린다", async () => {
    getUserOrderDetail.mockResolvedValue(ok(base));

    render(<OrderDetail orderId={481} />, { wrapper });

    expect(await screen.findByText("SM-20261106-000011")).toBeInTheDocument();
    expect(screen.getByText(ko.order_status_paid)).toBeInTheDocument();
    expect(screen.getByText("2026/11/06 15:05")).toBeInTheDocument();
    expect(screen.getByText("크롭 가디건")).toBeInTheDocument();
    expect(screen.getByText("李佳蓉")).toBeInTheDocument();
    expect(
      screen.getByText(/臺北市 信義區 松高路 11號 5樓/),
    ).toBeInTheDocument();
    expect(screen.getByText("2026/11/06 15:09")).toBeInTheDocument();
    expect(screen.getByText("LY74004967")).toBeInTheDocument();
    expect(screen.getByText("/ABC1234")).toBeInTheDocument();
    expect(screen.getAllByText("NT$1,530").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: ko.payment_retry })).toBeNull();
  });

  it("새 요금 주문은 한국·대만 국내 배송비를 나누고 박스 수를 붙인다", async () => {
    getUserOrderDetail.mockResolvedValue(
      ok({
        ...base,
        shippingFee: 1130,
        koreaShippingFee: 990,
        domesticShippingFee: 140,
        shippingBoxCount: 2,
        totalAmount: 2600,
        items: [
          {
            ...base.items[0],
            dispatch: {
              isOverseas: true,
              minDays: 7,
              maxDays: 14,
              label: "해외배송 · 7~14일 내 출고 예정",
            },
          },
        ],
      }),
    );

    render(<OrderDetail orderId={481} />, { wrapper });

    expect(await screen.findByText(ko.korea_shipping_fee)).toBeInTheDocument();
    expect(screen.getByText("NT$990")).toBeInTheDocument();
    expect(
      screen.getByText(`${ko.domestic_shipping_fee} (2박스)`),
    ).toBeInTheDocument();
    expect(screen.getByText("NT$140")).toBeInTheDocument();
    expect(
      screen.getByText("해외배송 · 7~14일 내 출고 예정"),
    ).toBeInTheDocument();
    expect(screen.queryByText(ko.order_single_shipping_fee_note)).toBeNull();
  });

  it("예전 요금 주문은 배송비 한 줄과 기존 안내를 그대로 둔다", async () => {
    getUserOrderDetail.mockResolvedValue(ok(base));

    render(<OrderDetail orderId={481} />, { wrapper });

    expect(await screen.findByText(ko.shipping_fee)).toBeInTheDocument();
    expect(screen.getByText("NT$60")).toBeInTheDocument();
    expect(screen.queryByText(ko.korea_shipping_fee)).toBeNull();
    expect(screen.queryByText(/박스/)).toBeNull();
    expect(
      screen.getByText(ko.order_single_shipping_fee_note),
    ).toBeInTheDocument();
  });

  it("결제 수단은 서버가 번역해 준 이름을 그대로 쓴다", async () => {
    getUserOrderDetail.mockResolvedValue(ok(base));

    render(<OrderDetail orderId={481} />, { wrapper });

    expect(await screen.findByText("ECPay (신용카드)")).toBeInTheDocument();
  });

  it("상태 배지는 서버 문구를 쓰고, 결제 완료면 배송 단계 진행바를 그린다", async () => {
    getUserOrderDetail.mockResolvedValue(
      ok({
        ...base,
        statusLabel: "已付款",
        deliveryStage: "PREPARING_ORDER",
        deliveryStageLabel: "商品準備中",
        deliveryStep: 2,
      }),
    );

    render(<OrderDetail orderId={481} />, { wrapper });

    expect(await screen.findByText("已付款")).toBeInTheDocument();
    const progress = screen.getByRole("progressbar", { name: "商品準備中" });
    expect(progress).toHaveAttribute("aria-valuenow", "2");
  });

  it("취소된 주문은 진행바 없이 배지로만 보여준다", async () => {
    getUserOrderDetail.mockResolvedValue(
      ok({
        ...base,
        status: "CANCELED",
        statusLabel: "訂單已取消",
        deliveryStage: "ORDER_CONFIRMED",
        deliveryStageLabel: "訂單確認",
        deliveryStep: 1,
      }),
    );

    render(<OrderDetail orderId={481} />, { wrapper });

    expect(await screen.findByText("訂單已取消")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("국제배송비 지원 할인이 있으면 금액 표에 할인 행을 그리고, 없으면 숨긴다", async () => {
    getUserOrderDetail.mockResolvedValue(
      ok({ ...base, internationalDiscount: 120, totalAmount: 1410 }),
    );

    const { unmount } = render(<OrderDetail orderId={481} />, { wrapper });

    expect(
      await screen.findByText(ko.international_shipping_discount),
    ).toBeInTheDocument();
    expect(screen.getByText("-NT$120")).toBeInTheDocument();

    unmount();
    getUserOrderDetail.mockResolvedValue(
      ok({ ...base, internationalDiscount: 0 }),
    );
    render(<OrderDetail orderId={481} />, { wrapper });

    expect(await screen.findByText("SM-20261106-000011")).toBeInTheDocument();
    expect(screen.queryByText(ko.international_shipping_discount)).toBeNull();
  });

  it("편의점 픽업이면 체인·매장명·매장 주소를 그린다", async () => {
    getUserOrderDetail.mockResolvedValue(
      ok({
        ...base,
        shipping: {
          shippingType: "CVS",
          recipientName: "李佳蓉",
          phone: "0912345678",
          postalCode: null,
          city: null,
          district: null,
          detailAddress: null,
          cvsStore: {
            logisticsSubType: "UNIMARTC2C",
            storeId: "131386",
            storeName: "建盛門市",
            storeAddress: "台北市中正區重慶南路一段122號",
            isOutsideIsland: false,
          },
        },
      }),
    );

    render(<OrderDetail orderId={481} />, { wrapper });

    expect(
      (await screen.findAllByText(/7-ELEVEN 建盛門市/)).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText("台北市中正區重慶南路一段122號"),
    ).toBeInTheDocument();
  });

  it("발행 전이면 발행 중 문구", async () => {
    getUserOrderDetail.mockResolvedValue(
      ok({ ...base, invoice: { type: "MEMBER_CARRIER", status: "PENDING" } }),
    );

    render(<OrderDetail orderId={481} />, { wrapper });

    expect(await screen.findByText(ko.invoice_issuing)).toBeInTheDocument();
  });

  it("입금 대기면 가상계좌와 기한을 보여 준다", async () => {
    getUserOrderDetail.mockResolvedValue(
      ok({
        ...base,
        status: "PAYMENT_WAITING",
        paidAt: null,
        payment: {
          paymentId: 13,
          method: "ECPAY",
          status: "WAITING_DEPOSIT",
          amount: 1530,
          depositInfo: {
            paymentType: "ATM_LAND",
            bankCode: "005",
            account: "5219111913127434",
          },
          expireAt: "2026-11-08T15:59:59Z",
        },
      }),
    );

    render(<OrderDetail orderId={481} />, { wrapper });

    expect(
      await screen.findByText(ko.order_status_payment_waiting),
    ).toBeInTheDocument();
    expect(screen.getByText("5219111913127434")).toBeInTheDocument();
    expect(screen.getByText(/2026\/11\/08 23:59/)).toBeInTheDocument();
  });

  it("결제 전이면 안내와 다시 결제하기 버튼이 있고, 누르면 결제 시작을 부른다", async () => {
    getUserOrderDetail.mockResolvedValue(
      ok({ ...base, status: "PENDING", paidAt: null, payment: null }),
    );
    postUserOrderPayment.mockResolvedValue(
      ok({
        paymentId: 14,
        method: "ECPAY",
        handoffUrl: "https://h",
        resultToken: "t",
      }),
    );

    render(<OrderDetail orderId={481} />, { wrapper });

    expect(await screen.findByText(ko.order_repay_notice)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: ko.payment_retry }));

    await waitFor(() =>
      expect(postUserOrderPayment).toHaveBeenCalledWith({
        orderId: 481,
        languageCode: "ko",
      }),
    );
  });

  it("주문을 못 찾으면 안내한다", async () => {
    const error = Object.assign(new Error("404"), {
      name: "HTTPError",
      response: new Response("{}", { status: 404 }),
    });
    getUserOrderDetail.mockRejectedValue(error);

    render(<OrderDetail orderId={999} />, { wrapper });

    expect(
      await screen.findByText(ko.order_detail_not_found),
    ).toBeInTheDocument();
  });

  it("매장 종류(logisticsSubType)가 없으면 매장명만 보여 준다", async () => {
    getUserOrderDetail.mockResolvedValue(
      ok({
        ...base,
        shipping: {
          shippingType: "CVS",
          recipientName: "李佳蓉",
          phone: "0912345678",
          postalCode: null,
          city: null,
          district: null,
          detailAddress: null,
          cvsStore: {
            storeName: "全家 信義店",
            storeAddress: "台北市信義區",
            isOutsideIsland: false,
          },
        },
      }),
    );

    render(<OrderDetail orderId={481} />, { wrapper });

    expect((await screen.findAllByText(/全家 信義店/)).length).toBeGreaterThan(
      0,
    );
    expect(screen.queryByText(/undefined/)).toBeNull();
  });

  describe("박스 배송", () => {
    it("박스마다 상태·담긴 상품·운송장·수령일·반품 마감을 보인다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok({
          ...base,
          parcels: [
            {
              parcelId: 13,
              boxNo: 2,
              status: "DELIVERED",
              statusLabel: "수령 완료",
              carrier: "7-ELEVEN",
              trackingNo: "D12345678902",
              deliveredAt: "2026-12-17T06:30:00.000Z",
              confirmsAt: "2026-12-24T16:00:00.000Z",
              items: [{ orderItemId: 1, quantity: 1 }],
            },
          ],
        }),
      );

      render(<OrderDetail orderId={481} />, { wrapper });

      expect(await screen.findByText("박스 2")).toBeInTheDocument();
      expect(screen.getByText("수령 완료")).toBeInTheDocument();
      expect(screen.getByText("7-ELEVEN D12345678902")).toBeInTheDocument();
      expect(screen.getByText("2026/12/17")).toBeInTheDocument();
      expect(screen.getByText("2026/12/24까지 반품 신청")).toBeInTheDocument();
    });

    it("박스가 없는 주문은 지금처럼 진행바만 보이고 박스 영역은 없다", async () => {
      getUserOrderDetail.mockResolvedValue(ok(base));

      render(<OrderDetail orderId={481} />, { wrapper });

      await screen.findByText("SM-20261106-000011");
      expect(screen.queryByText("배송")).toBeNull();
    });
  });

  describe("취소·반품", () => {
    const withItem = (extra: object) => ({
      ...base,
      items: [{ ...base.items[0], quantity: 2, ...extra }],
    });

    it("주문 수량과 취소 수량을 따로 보인다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok(withItem({ canceledQuantity: 1, cancelableQuantity: 1 })),
      );

      render(<OrderDetail orderId={481} />, { wrapper });

      expect(await screen.findByText("취소 1개")).toBeInTheDocument();
      expect(screen.getByText(`${ko.quantity} 2`)).toBeInTheDocument();
    });

    it("준비 중 상품과 받은 상품이 섞이면 두 버튼이 함께 보인다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok({
          ...base,
          items: [
            { ...base.items[0], cancelableQuantity: 1 },
            {
              ...base.items[0],
              orderItemId: 2,
              productName: "캔버스 토트백",
              returnableQuantity: 1,
              returnKind: "RETURN",
            },
          ],
        }),
      );

      render(<OrderDetail orderId={481} />, { wrapper });

      expect(
        await screen.findByRole("button", { name: ko.order_cancel_request }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "반품 신청" }),
      ).toBeInTheDocument();
    });

    it("신청할 수 있는 수량이 없으면 영역을 그리지 않는다", async () => {
      getUserOrderDetail.mockResolvedValue(ok(base));

      render(<OrderDetail orderId={481} />, { wrapper });

      await screen.findByText("SM-20261106-000011");
      expect(screen.queryByText(ko.order_cancel_section)).toBeNull();
    });

    it("미리보기 금액을 보여 주고, 본 금액과 창을 열 때 만든 키로 신청한다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok(withItem({ cancelableQuantity: 2 })),
      );
      postUserOrderCancelPreview.mockResolvedValue(
        ok({
          kind: "INSTANT_CANCEL",
          refund: {
            productAmount: 2940,
            koreaShippingFee: 0,
            domesticShippingFee: 60,
            totalAmount: 3000,
          },
        }),
      );
      postUserOrderCancel.mockResolvedValue(
        ok({ requestNumber: "CN1", status: "APPROVED" }),
      );

      render(<OrderDetail orderId={481} />, { wrapper });

      fireEvent.click(
        await screen.findByRole("button", { name: ko.order_cancel_request }),
      );
      const dialog = await screen.findByRole("dialog");
      expect(
        await within(dialog).findByText(
          "신청하면 바로 취소되고 환불이 시작돼요",
        ),
      ).toBeInTheDocument();
      expect(postUserOrderCancelPreview).toHaveBeenCalledWith(
        expect.objectContaining({
          orderId: 481,
          items: [{ orderItemId: 1, quantity: 2 }],
        }),
      );

      const submit = within(dialog).getByRole("button", {
        name: "NT$3,000 환불받고 취소",
      });
      fireEvent.click(submit);
      fireEvent.click(submit);

      await waitFor(() => expect(postUserOrderCancel).toHaveBeenCalled());
      const [request] = postUserOrderCancel.mock.calls[0] as [
        { requestKey: string },
      ];
      expect(request).toEqual(
        expect.objectContaining({
          orderId: 481,
          expectedRefundAmount: 3000,
          items: [
            {
              orderItemId: 1,
              quantity: 2,
              reason: null,
              reasonDetail: null,
            },
          ],
        }),
      );
      expect(request.requestKey).toMatch(/^[0-9a-f-]{36}$/);
      // 빠르게 두 번 눌러도 한 번만 보낸다
      expect(postUserOrderCancel).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(getUserOrderDetail).toHaveBeenCalledTimes(2));
    });

    it("금액이 바뀌었다는 409 면 다시 보내지 않고 새 금액으로 확인받는다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok(withItem({ cancelableQuantity: 1 })),
      );
      postUserOrderCancelPreview.mockResolvedValue(
        ok({
          kind: "CANCEL_REVIEW",
          refund: {
            productAmount: 1470,
            koreaShippingFee: 0,
            domesticShippingFee: 0,
            totalAmount: 1470,
          },
        }),
      );
      postUserOrderCancel.mockRejectedValue(
        new HTTPError(
          new Response(
            JSON.stringify({
              message: "refund changed",
              data: { preview: { kind: "CANCEL_REVIEW", refund: null } },
            }),
            { status: 409 },
          ),
          new Request("https://api.test/user/order/481/cancel"),
          {} as never,
        ),
      );

      render(<OrderDetail orderId={481} />, { wrapper });

      fireEvent.click(
        await screen.findByRole("button", { name: ko.order_cancel_request }),
      );
      const dialog = await screen.findByRole("dialog");
      fireEvent.click(
        await within(dialog).findByRole("button", {
          name: "NT$1,470 환불받고 취소",
        }),
      );

      expect(
        await within(dialog).findByText(
          "환불 금액이 바뀌었어요. 다시 확인해 주세요",
        ),
      ).toBeInTheDocument();
      expect(postUserOrderCancel).toHaveBeenCalledTimes(1);
      await waitFor(() =>
        expect(postUserOrderCancelPreview).toHaveBeenCalledTimes(2),
      );
    });

    it("기한이 지난 상품만 남으면 반품 창 제목이 상품 문제 접수다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok(withItem({ returnableQuantity: 1, returnKind: "PRODUCT_ISSUE" })),
      );
      postUserOrderReturn.mockResolvedValue(ok({ requestNumber: "RF1" }));

      render(<OrderDetail orderId={481} />, { wrapper });

      fireEvent.click(await screen.findByRole("button", { name: "반품 신청" }));
      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByRole("heading", { name: "상품 문제 접수" }),
      ).toBeInTheDocument();

      fireEvent.click(
        within(dialog).getByRole("button", { name: "상품 문제 접수" }),
      );
      await waitFor(() =>
        expect(postUserOrderReturn).toHaveBeenCalledWith(
          expect.objectContaining({
            orderId: 481,
            items: [
              {
                orderItemId: 1,
                quantity: 1,
                reason: null,
                reasonDetail: null,
              },
            ],
          }),
        ),
      );
    });

    it("환불이 실패해도 접수 내역은 취소 실패가 아니라 취소 완료 · 환불 지연이다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok({
          ...base,
          requests: [
            {
              requestId: 30,
              requestNumber: "CN26121448203957",
              type: "CANCEL",
              kind: "INSTANT_CANCEL",
              status: "APPROVED",
              refundStatus: "FAILED",
              requestedAt: "2026-12-14T02:00:00Z",
              refund: {
                productAmount: 1280,
                koreaShippingFee: 0,
                domesticShippingFee: 0,
                totalAmount: 1280,
              },
              items: [
                {
                  orderItemId: 1,
                  quantity: 1,
                  reason: null,
                  isOverdue: false,
                },
              ],
            },
          ],
        }),
      );

      render(<OrderDetail orderId={481} />, { wrapper });

      expect(
        await screen.findByText(`취소 완료 · ${ko.order_refund_delayed}`),
      ).toBeInTheDocument();
      expect(screen.getByText("NT$1,280")).toBeInTheDocument();
    });
  });

  describe("예전 주문 단위 취소·환불", () => {
    const cancellable = {
      ...base,
      cancellationRequestedAt: null,
      refund: null,
      refundedAmount: 0,
    };

    it("접수된 주문은 신청 시각과 환불 상태를 보이고 버튼은 없다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok({
          ...cancellable,
          status: "CANCELED",
          cancellationRequestedAt: "2026-11-06T08:00:00Z",
          refund: {
            status: "COMPLETED",
            amount: 1530,
            requestedAt: "2026-11-06T08:00:00Z",
            completedAt: "2026-11-06T08:01:00Z",
          },
          refundedAmount: 1530,
        }),
      );

      render(<OrderDetail orderId={481} />, { wrapper });

      expect(
        await screen.findByText(ko.order_cancel_section),
      ).toBeInTheDocument();
      expect(screen.getByText("2026/11/06 16:00")).toBeInTheDocument();
      expect(screen.getByText(ko.order_refund_completed)).toBeInTheDocument();
      expect(screen.getByText(ko.order_refund_card_notice)).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: ko.order_cancel_request }),
      ).toBeNull();
    });

    it("취소를 접수한 결제 완료 주문은 헤더 상태 배지 옆에 취소 신청됨을 붙인다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok({
          ...cancellable,
          cancellationRequestedAt: "2026-11-06T08:00:00Z",
        }),
      );

      render(<OrderDetail orderId={481} />, { wrapper });

      const header = (await screen.findByText("SM-20261106-000011")).closest(
        "header",
      ) as HTMLElement;
      expect(
        within(header).getByText(ko.order_cancel_requested_badge),
      ).toBeInTheDocument();
    });

    it("이미 취소된 주문은 취소 신청됨을 따로 붙이지 않는다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok({
          ...cancellable,
          status: "CANCELED",
          cancellationRequestedAt: "2026-11-06T08:00:00Z",
        }),
      );

      render(<OrderDetail orderId={481} />, { wrapper });

      await screen.findByText("SM-20261106-000011");
      expect(screen.queryByText(ko.order_cancel_requested_badge)).toBeNull();
    });

    it("환불이 지연되면 고객센터 확인 안내를 보인다", async () => {
      getUserOrderDetail.mockResolvedValue(
        ok({
          ...cancellable,
          cancellationRequestedAt: "2026-11-06T08:00:00Z",
          refund: {
            status: "FAILED",
            amount: 1530,
            requestedAt: "2026-11-06T08:00:00Z",
          },
        }),
      );

      render(<OrderDetail orderId={481} />, { wrapper });

      expect(
        await screen.findByText(ko.order_refund_delayed_notice),
      ).toBeInTheDocument();
    });
  });
});
