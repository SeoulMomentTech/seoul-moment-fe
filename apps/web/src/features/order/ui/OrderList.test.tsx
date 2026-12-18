import type { ReactNode } from "react";

import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useUserAuthStore } from "@shared/lib/hooks/useUserAuthStore";

import ko from "@/i18n/messages/ko.json";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";

import { OrderList } from "./OrderList";

const getUserOrderList = vi.fn();
vi.mock("@shared/services/userOrder", async (importOriginal) => ({
  ...(await importOriginal<typeof UserOrderService>()),
  getUserOrderList: (req: unknown) => getUserOrderList(req),
}));

// eslint-disable-next-line import/order
import type * as UserOrderService from "@shared/services/userOrder";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={`/ko${href}`}>{children}</a>
  ),
}));

vi.mock("next/navigation", () => ({ useParams: () => ({ locale: "ko" }) }));

const item = (orderItemId: number, extra: object = {}) => ({
  orderItemId,
  productItemId: orderItemId,
  brandId: 1,
  brandName: "ONDO",
  productName: "무브 쇼츠",
  optionText: "레드 / S",
  imageUrl: "",
  unitPrice: 1500,
  unitDiscountPrice: 1280,
  quantity: 2,
  totalPrice: 2560,
  dispatch: null,
  canceledQuantity: 0,
  returnedQuantity: 0,
  confirmedQuantity: 0,
  ...extra,
});

const order = (id: number, extra: object = {}) => ({
  orderId: id,
  orderNumber: `SM-20261124-0000${id}`,
  orderedAt: "2026-11-24T10:28:00Z",
  status: "PAID",
  statusLabel: "결제 완료",
  deliveryStage: "PREPARING_ORDER",
  deliveryStageLabel: "상품 준비 중",
  deliveryStep: 2,
  totalAmount: 2770,
  internationalDiscount: 0,
  itemCount: 1,
  items: [item(901)],
  cancellationRequested: false,
  parcels: [],
  ...extra,
});

// 새 키는 로케일 동기화 전이라 여기서 채운다
const messages = {
  ...ko,
  amount_per_item: "{amount} / 개",
  order_item_count: "{count}개",
  order_item_canceled: "취소 {count}개",
};

const page = (list: object[], total: number) => ({
  result: true,
  data: { list, total },
});

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    <NextIntlClientProvider locale="ko" messages={messages}>
      {children}
    </NextIntlClientProvider>
  </QueryClientProvider>
);

describe("OrderList", () => {
  beforeEach(() => {
    useUserAuthStore.setState({ id: 1, isAuthenticated: true });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("주문 카드를 그리고 상세로 연결한다 — 상품·배지·진행바", async () => {
    getUserOrderList.mockResolvedValue(page([order(27)], 1));

    render(<OrderList />, { wrapper });

    const link = await screen.findByRole("link", { name: /무브 쇼츠/ });
    expect(link).toHaveAttribute("href", "/ko/mypage/order/27");
    expect(screen.getByText("결제 완료")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "상품 준비 중" }),
    ).toBeInTheDocument();
  });

  it("주문 상품을 처음부터 모두 펼치고 총액은 보여주지 않는다", async () => {
    getUserOrderList.mockResolvedValue(
      page(
        [
          order(27, {
            itemCount: 2,
            items: [
              item(901, {
                dispatch: {
                  isOverseas: true,
                  minDays: 7,
                  maxDays: 14,
                  label: "해외배송 · 7~14일 내 출고 예정",
                },
              }),
              item(902, {
                productName: "캔버스 토트백",
                optionText: "",
                unitDiscountPrice: 900,
                quantity: 1,
              }),
            ],
          }),
        ],
        1,
      ),
    );

    render(<OrderList />, { wrapper });

    expect(await screen.findByText("무브 쇼츠")).toBeInTheDocument();
    expect(screen.getByText("레드 / S · 수량 2")).toBeInTheDocument();
    expect(
      screen.getByText("해외배송 · 7~14일 내 출고 예정"),
    ).toBeInTheDocument();
    // 정가가 아니라 개당 적용가다
    expect(screen.getByText("NT$1,280 / 개")).toBeInTheDocument();

    expect(screen.getByText("캔버스 토트백")).toBeInTheDocument();
    expect(screen.getByText("수량 1")).toBeInTheDocument();
    expect(screen.getByText("NT$900 / 개")).toBeInTheDocument();

    expect(screen.queryByText(/외 \d+건/)).toBeNull();
    expect(screen.queryByText("NT$2,770")).toBeNull();
    // 카드 전체가 링크라 줄 안에 상품 링크를 두지 않는다
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("취소된 주문은 진행바 없이 배지만 그린다", async () => {
    getUserOrderList.mockResolvedValue(
      page([order(26, { status: "CANCELED", statusLabel: "주문 취소" })], 1),
    );

    render(<OrderList />, { wrapper });

    expect(await screen.findByText("주문 취소")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("취소를 신청한 주문은 상태 배지 옆에 취소 신청됨을 붙인다", async () => {
    getUserOrderList.mockResolvedValue(
      page([order(27, { cancellationRequested: true })], 1),
    );

    render(<OrderList />, { wrapper });

    expect(
      await screen.findByText(ko.order_cancel_requested_badge),
    ).toBeInTheDocument();
    expect(screen.getByText("결제 완료")).toBeInTheDocument();
  });

  it("이미 취소된 주문은 취소 신청됨을 따로 붙이지 않는다", async () => {
    getUserOrderList.mockResolvedValue(
      page(
        [
          order(26, {
            status: "CANCELED",
            statusLabel: "주문 취소",
            cancellationRequested: true,
          }),
        ],
        1,
      ),
    );

    render(<OrderList />, { wrapper });

    await screen.findByText("주문 취소");
    expect(screen.queryByText(ko.order_cancel_requested_badge)).toBeNull();
  });

  it("취소 신청이 없으면 취소 신청됨을 그리지 않는다", async () => {
    getUserOrderList.mockResolvedValue(page([order(27)], 1));

    render(<OrderList />, { wrapper });

    await screen.findByText("결제 완료");
    expect(screen.queryByText(ko.order_cancel_requested_badge)).toBeNull();
  });

  it("더 받을 주문이 있으면 더보기로 다음 페이지를 부른다", async () => {
    getUserOrderList
      .mockResolvedValueOnce(page([order(1)], 2))
      .mockResolvedValueOnce(page([order(2)], 2));

    render(<OrderList />, { wrapper });

    fireEvent.click(await screen.findByRole("button", { name: ko.more }));

    expect(
      await screen.findByRole("link", { name: /SM-20261124-00002/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: new RegExp(ko.more) }),
    ).toBeNull();
    expect(getUserOrderList).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 2, status: "ALL", months: 3 }),
    );
  });

  it("주문이 없으면 빈 상태와 쇼핑 계속하기를 보여준다", async () => {
    getUserOrderList.mockResolvedValue(page([], 0));

    render(<OrderList />, { wrapper });

    expect(await screen.findByText(ko.order_list_empty)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: ko.payment_continue_shopping }),
    ).toHaveAttribute("href", "/ko/");
  });

  it("목록을 못 불러오면 오류 문구를 보여준다", async () => {
    getUserOrderList.mockRejectedValue(new Error("boom"));

    render(<OrderList />, { wrapper });

    expect(await screen.findByText(ko.order_list_error)).toBeInTheDocument();
  });

  it("상태 탭을 바꾸면 그 상태로 다시 부른다", async () => {
    getUserOrderList.mockResolvedValue(page([order(27)], 1));

    render(<OrderList />, { wrapper });
    await screen.findByText("결제 완료");

    fireEvent.click(
      screen.getByRole("tab", { name: ko.order_filter_canceled }),
    );

    await screen.findByRole("tab", {
      name: ko.order_filter_canceled,
      selected: true,
    });
    expect(getUserOrderList).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: "CANCELED", page: 1 }),
    );
  });

  it("박스에 나뉜 상품은 상품 옆에 박스마다 상태를 붙이고, 취소 수량은 따로 적는다", async () => {
    getUserOrderList.mockResolvedValue(
      page(
        [
          order(1, {
            items: [
              item(901, { quantity: 3, canceledQuantity: 1 }),
              item(902, { productName: "캔버스 토트백", quantity: 1 }),
            ],
            parcels: [
              {
                parcelId: 1,
                boxNo: 1,
                status: "READY_FOR_PICKUP",
                statusLabel: "픽업 대기 중",
                items: [
                  { orderItemId: 901, quantity: 1 },
                  { orderItemId: 902, quantity: 1 },
                ],
              },
              {
                parcelId: 2,
                boxNo: 2,
                status: "DELIVERED",
                statusLabel: "수령 완료",
                items: [{ orderItemId: 901, quantity: 1 }],
              },
            ],
          }),
        ],
        1,
      ),
    );

    render(<OrderList />, { wrapper });

    expect(
      await screen.findByText("1개 픽업 대기 중 · 1개 수령 완료 · 취소 1개"),
    ).toBeInTheDocument();
    expect(screen.getByText("픽업 대기 중")).toBeInTheDocument();
  });
});
