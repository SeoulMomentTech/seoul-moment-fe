import type { ReactNode } from "react";

import { describe, expect, it, vi } from "vitest";

import type { OrderSource } from "@entities/order";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";

import { useOrderItems } from "./useOrderItems";

vi.mock("next/navigation", () => ({ useParams: () => ({ locale: "ko" }) }));

const postUserOrderPreview = vi.fn().mockResolvedValue({
  result: true,
  data: {
    brandGroups: [],
    totalProductAmount: 0,
    shippingFee: 60,
    isRemoteIsland: false,
    isShippingEstimated: true,
    freeShippingThreshold: 1150,
    amountToFreeShipping: 1150,
    totalAmount: 60,
  },
});

vi.mock("@shared/services/userOrder", () => ({
  postUserOrderPreview: (req: unknown) => postUserOrderPreview(req),
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    {children}
  </QueryClientProvider>
);

const source: OrderSource = { type: "cart", cartItemIds: [1, 2] };

const lastRequest = () =>
  postUserOrderPreview.mock.calls[
    postUserOrderPreview.mock.calls.length - 1
  ][0];

describe("useOrderItems", () => {
  it("택배는 縣市·區 를 보낸다", async () => {
    renderHook(
      () =>
        useOrderItems({
          source,
          previewShipping: {
            shippingType: "HOME",
            city: "臺北市",
            district: "信義區",
          },
        }),
      { wrapper },
    );

    await waitFor(() => expect(postUserOrderPreview).toHaveBeenCalled());
    expect(lastRequest()).toMatchObject({ city: "臺北市", district: "信義區" });
    expect(lastRequest()).not.toHaveProperty("shippingType");
  });

  it("편의점은 매장 토큰이 있을 때만 CVS 로 보낸다", async () => {
    renderHook(
      () =>
        useOrderItems({
          source,
          previewShipping: { shippingType: "CVS", cvsStoreToken: "tok123" },
        }),
      { wrapper },
    );

    await waitFor(() =>
      expect(lastRequest()).toMatchObject({
        shippingType: "CVS",
        cvsStoreToken: "tok123",
      }),
    );
  });

  it("매장을 고르기 전에도 CVS 로 묻고, 입력한 주소를 택배 비교용으로 같이 보낸다", async () => {
    postUserOrderPreview.mockClear();

    renderHook(
      () =>
        useOrderItems({
          source,
          previewShipping: {
            shippingType: "CVS",
            city: "臺北市",
            district: "信義區",
          },
        }),
      { wrapper },
    );

    await waitFor(() => expect(postUserOrderPreview).toHaveBeenCalled());
    expect(lastRequest()).toMatchObject({
      shippingType: "CVS",
      city: "臺北市",
      district: "信義區",
    });
    expect(lastRequest()).not.toHaveProperty("cvsStoreToken");
  });

  it("區 가 아직 없으면 縣市 도 보내지 않는다", async () => {
    postUserOrderPreview.mockClear();

    renderHook(
      () =>
        useOrderItems({
          source,
          previewShipping: { shippingType: "CVS", city: "臺北市" },
        }),
      { wrapper },
    );

    await waitFor(() => expect(postUserOrderPreview).toHaveBeenCalled());
    expect(lastRequest()).not.toHaveProperty("city");
    expect(lastRequest()).not.toHaveProperty("district");
  });
});
