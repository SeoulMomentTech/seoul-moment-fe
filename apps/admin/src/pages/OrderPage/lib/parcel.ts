import type {
  AdminOrderCustomerDetail,
  AdminOrderParcelStatus,
} from "@shared/services/order";

/**
 * 박스 상태 28개. 화면에 보이는 문구는 서버가 준 statusLabel 을 쓰고, 이 이름은 상태를 고르는
 * 칸에만 쓴다. 위는 정상 흐름, 아래는 예외 상태다.
 */
export const PARCEL_STATUS_GROUPS: {
  label: string;
  options: { value: AdminOrderParcelStatus; label: string }[];
}[] = [
  {
    label: "배송 흐름",
    options: [
      { value: "PREPARING", label: "준비 중" },
      { value: "KR_PREPARING", label: "한국 출고 준비" },
      { value: "KR_SHIPPED", label: "한국 출고" },
      { value: "INTERNATIONAL_TRANSIT", label: "국제 운송 중" },
      { value: "CUSTOMS_CLEARANCE", label: "통관 중" },
      { value: "TW_WAREHOUSE_RECEIVED", label: "대만 창고 입고" },
      { value: "INSPECTING", label: "검수 중" },
      { value: "SHIPPED", label: "배송 시작 (운송사 인계)" },
      { value: "IN_TRANSIT", label: "배송 중" },
      { value: "OUT_FOR_DELIVERY", label: "배달 출발" },
      { value: "READY_FOR_PICKUP", label: "픽업 대기 중" },
      { value: "DELIVERED", label: "수령 완료" },
    ],
  },
  {
    label: "예외",
    options: [
      { value: "PICKUP_EXPIRED", label: "픽업 기한 지남" },
      { value: "POST_OFFICE_HOLD", label: "우체국 보관" },
      { value: "DELIVERY_FAILED", label: "배달 실패" },
      { value: "DELIVERY_REFUSED", label: "수령 거부" },
      { value: "RETURN_IN_TRANSIT", label: "반송 중" },
      { value: "RETURNED_TO_HUB", label: "물류센터로 반송" },
      { value: "RETURN_READY_FOR_PICKUP", label: "반송품 픽업 대기" },
      { value: "RETURN_COMPLETED", label: "반송 완료" },
      { value: "SHIPMENT_DELAYED", label: "출고 지연" },
      { value: "DELIVERY_DELAYED", label: "배송 지연" },
      { value: "STORE_RESELECTION", label: "매장 재선택 필요" },
      { value: "PACKAGE_OVERSIZED", label: "규격 초과" },
      { value: "PACKAGE_LOST", label: "분실" },
      { value: "PACKAGE_DAMAGED", label: "파손" },
      { value: "DELIVERY_EXCEPTION", label: "배송 이상" },
      { value: "LOGISTICS_CREATE_FAILED", label: "물류 접수 실패" },
    ],
  },
];

export interface UnpackedItem {
  orderItemId: number;
  /** 박스에 더 담을 수 있는 수량 */
  quantity: number;
}

/** 담지 않은 수량 = 주문 수량 - 취소 수량 - 모든 박스에 담은 수량 */
export const getUnpackedItems = (
  order: Pick<AdminOrderCustomerDetail, "items" | "parcels">,
): UnpackedItem[] =>
  order.items
    .map((item) => {
      const packed = order.parcels
        .flatMap((parcel) => parcel.items)
        .filter((packedItem) => packedItem.orderItemId === item.orderItemId)
        .reduce((sum, packedItem) => sum + packedItem.quantity, 0);
      return {
        orderItemId: item.orderItemId,
        quantity: Math.max(0, item.quantity - item.canceledQuantity - packed),
      };
    })
    .filter((item) => item.quantity > 0);

/** 편의점 매장 종류 → 전자지도 체인 */
export const toCvsChain = (logisticsSubType: string) => {
  if (logisticsSubType.startsWith("UNIMART")) return "UNIMART";
  if (logisticsSubType.startsWith("FAMI")) return "FAMI";
  if (logisticsSubType.startsWith("HILIFE")) return "HILIFE";
  return null;
};

/** 매장을 고른 뒤 돌아올 어드민 주소에 붙는 쿼리 */
export const CVS_RETURN_ORDER_PARAM = "cvsOrderId";
export const CVS_STORE_TOKEN_PARAM = "cvsStoreToken";

/** 전자지도로 보낼 주소. 매장을 고르면 returnUrl?cvsStoreToken=… 으로 돌아온다 */
export const buildCvsMapUrl = ({
  apiBaseUrl,
  chain,
  returnUrl,
}: {
  apiBaseUrl: string;
  chain: string;
  returnUrl: string;
}) => {
  const url = new URL("logistics/cvs/map", `${apiBaseUrl.replace(/\/$/, "")}/`);
  url.searchParams.set("chain", chain);
  url.searchParams.set("returnUrl", returnUrl);
  return url.toString();
};
