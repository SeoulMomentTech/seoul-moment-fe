import { languageMap, type LanguageType } from "@/i18n/const";

import type { CvsStore } from "./logistics";
import type {
  DispatchInfo,
  ShippingFeeBreakdown,
  ShippingUnavailableReason,
} from "./shipping";
import type {
  UserCartBrandGroup,
  UserCartItem,
  UserInternationalDiscount,
} from "./userCart";

import type { CommonRes, PublicLanguageCode } from "./";
import { api } from "./";

// beforeRequest 훅은 GET 의 languageCode 쿼리만 Accept-language 로 옮긴다.
// 주문 API 는 POST 이면서 언어 헤더가 필수라 여기서 직접 채운다.
const acceptLanguageHeaders = (languageCode: LanguageType) => ({
  "Accept-language": languageMap[languageCode] ?? "ko",
});

export interface UserOrderDirectItem {
  /** 상품 변형(SKU) ID. 상품상세 v1 응답의 variants[].id */
  productVariantId: number;
  quantity: number;
}

/**
 * 주문 대상. 장바구니에서 주문하면 cartItemIds, 상품상세 "구매하기" 면 items 를 보낸다.
 * 스웨거의 "둘 중 정확히 하나" 규칙을 타입으로 강제한다. 미리보기와 주문 생성이 같은 규칙이라
 * 한 타입을 둘이 나눠 쓴다.
 */
export type UserOrderSourceBody =
  | { cartItemIds: number[]; items?: never }
  | { cartItemIds?: never; items: UserOrderDirectItem[] };

/** 배송 방법. HOME 택배 / CVS 편의점 픽업. 생략하면 HOME 이다 */
export type UserOrderShippingType = "HOME" | "CVS";

/**
 * 미리보기의 배송비 입력. 택배는 縣市·區 로, 편의점 픽업은 매장 토큰으로 지역을 정한다.
 * 어느 쪽이든 생략하면 본섬 기준 예상값(isShippingEstimated=true)이라 택배는 둘 다 없거나
 * 둘 다 있다. 離島 매장이면 외섬 요금이 붙는다.
 */
type UserOrderPreviewShipping = (
  | { shippingType?: "HOME"; cvsStoreToken?: never }
  | {
      shippingType: "CVS";
      /** 전자지도에서 고른 매장의 cvsStoreToken. 생략하면 본섬 기준 예상 배송비다 */
      cvsStoreToken?: string;
    }
) &
  // CVS 에 같이 보내면 shippingOptions 의 주소배송 비교 금액에만 쓴다
  ({ city: string; district: string } | { city?: never; district?: never });

export type PostUserOrderPreviewReq = PublicLanguageCode &
  UserOrderSourceBody &
  UserOrderPreviewShipping;

/** 미리보기 라인. items("구매하기")로 부르면 장바구니 라인이 아니라 cartItemId 가 null 이다 */
export interface UserOrderPreviewItem extends Omit<UserCartItem, "cartItemId"> {
  cartItemId: number | null;
}

export interface UserOrderPreviewBrandGroup
  extends Omit<UserCartBrandGroup, "items"> {
  items: UserOrderPreviewItem[];
}

/** 편의점 체인. UNIMART 7-ELEVEN / FAMI FamilyMart / HILIFE Hi-Life */
export type UserOrderCvsChain = "UNIMART" | "FAMI" | "HILIFE";

/** 수령 방법 하나의 박스 수·배송비. 주문서에서 방법을 비교할 때 쓴다 */
export interface UserOrderShippingOptionQuote {
  shippingType: UserOrderShippingType;
  /** 주소배송이면 null */
  cvsChain: UserOrderCvsChain | null;
  /** 이 방법을 고를 수 있는지 */
  isAvailable: boolean;
  unavailableReason: ShippingUnavailableReason | null;
  /** 이 방법을 막은 상품 (productItemId). 없으면 빈 배열 */
  blockedProductItemIds: number[];
  /** 박스 수. 고를 수 없으면 0 */
  boxCount: number;
  /** 대만 국내 배송비 NT$ (박스 합계). 고를 수 없으면 0 */
  fee: number;
}

export interface PostUserOrderPreviewRes
  extends UserInternationalDiscount,
    ShippingFeeBreakdown {
  /** 브랜드별 묶음 (표시용) */
  brandGroups: UserOrderPreviewBrandGroup[];
  totalProductAmount: number;
  /** 배송비 합 (한국 + 대만 국내). isShippingEstimated 가 true 면 본섬 기준 예상값이다 */
  shippingFee: number;
  /** 수령 방법별 비교 (주소배송 · 7-ELEVEN · FamilyMart). 새 요금이 꺼져 있으면 빈 배열 */
  shippingOptions: UserOrderShippingOptionQuote[];
  isRemoteIsland: boolean;
  /** city·district(또는 cvsStoreToken)를 생략하면 true 이고 본섬 기준으로 계산된다 */
  isShippingEstimated: boolean;
  /** 0 이면 무료배송이 없다 (안내를 숨긴다) */
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  totalAmount: number;
}

/**
 * @description 주문서 금액 미리보기 (장바구니 주문 · 상품상세 구매하기).
 * DB 를 변경하지 않으며, 주소(또는 편의점 매장)를 바꾸면 다시 호출해야 한다.
 */
export const postUserOrderPreview = ({
  languageCode,
  ...data
}: PostUserOrderPreviewReq) =>
  api
    .post("user/order/preview", {
      json: data,
      headers: acceptLanguageHeaders(languageCode),
    })
    .json<CommonRes<PostUserOrderPreviewRes>>();

export type UserOrderPaymentMethod = "LINE_PAY" | "ECPAY";

export interface UserOrderShipping {
  recipientName: string;
  phone: string;
  postalCode: string;
  /** 縣市 */
  city: string;
  /** 區/鄉 */
  district: string;
  detailAddress: string;
  requestMessage?: string;
}

export interface UserOrderCvsPickup {
  /** 전자지도에서 매장을 고른 뒤 받은 cvsStoreToken (GET logistics/cvs/map). 1시간 유효 */
  storeToken: string;
  /** 받는 분 실명 — 수령 시 신분증과 대조한다. 중문 2–5자 또는 영문 4–10자(공백·숫자 불가) */
  recipientName: string;
  /** 받는 분 휴대폰. 09 로 시작하는 10자리. 도착 문자가 간다 */
  phone: string;
}

/**
 * 배송 방법별 입력.
 * - HOME: 기본 배송지를 쓰면 shipping 을 못 보내고, 직접 입력하면 반드시 보내야 한다
 *   (스웨거의 "useDefaultShipping 이 false 일 때 필수").
 * - CVS: cvsPickup 이 필수이고 useDefaultShipping·shipping 은 보지 않는다.
 */
type UserOrderShippingOption =
  | {
      shippingType?: "HOME";
      useDefaultShipping: true;
      shipping?: never;
      cvsPickup?: never;
    }
  | {
      shippingType?: "HOME";
      useDefaultShipping: false;
      shipping: UserOrderShipping;
      cvsPickup?: never;
    }
  | {
      shippingType: "CVS";
      cvsPickup: UserOrderCvsPickup;
      useDefaultShipping?: never;
      shipping?: never;
    };

/**
 * 전자발표(電子發票) 받는 방법.
 * MEMBER_CARRIER ECPay 회원 載具(이메일) / MOBILE_BARCODE 휴대폰 바코드 /
 * CITIZEN_CERT 自然人憑證 / DONATION 기부 / COMPANY 회사(統一編號)
 */
export type UserOrderInvoiceType =
  | "MEMBER_CARRIER"
  | "MOBILE_BARCODE"
  | "CITIZEN_CERT"
  | "DONATION"
  | "COMPANY";

/** 발표 방법마다 필요한 값이 다르다. 소문자 carrierNum 은 서버가 대문자로 바꾼다 */
export type UserOrderInvoice =
  | { type: "MEMBER_CARRIER" }
  | {
      type: "MOBILE_BARCODE" | "CITIZEN_CERT";
      /** MOBILE_BARCODE: "/" + 7자(영문 대문자·숫자·+-.) / CITIZEN_CERT: 영문 대문자 2 + 숫자 14 */
      carrierNum: string;
    }
  | {
      type: "DONATION";
      /** 愛心碼 숫자 3–7자리. 없는 코드면 주문이 400 이라 먼저 확인한다 */
      loveCode: string;
    }
  | {
      type: "COMPANY";
      /** 統一編號 8자리 */
      companyTaxId: string;
      /** 회사명 (60자 이하) */
      companyName?: string;
    };

export type CreateUserOrderReq = PublicLanguageCode &
  UserOrderSourceBody &
  UserOrderShippingOption & {
    paymentMethod: UserOrderPaymentMethod;
    /** 생략하면 MEMBER_CARRIER(회원 이메일로 받음). 결제가 확정되면 서버가 발행한다 */
    invoice?: UserOrderInvoice;
  };

export interface CreateUserOrderRes {
  orderId: number;
  /** 예: "SM-20260903-000481" */
  orderNumber: string;
  totalAmount: number;
}

/**
 * @description 주문 생성 (결제하기 직전). PENDING 으로 생성되며 재고 차감도 장바구니 비우기도 하지 않는다.
 */
export const createUserOrder = ({
  languageCode,
  ...data
}: CreateUserOrderReq) =>
  api
    .post("user/order", {
      json: data,
      headers: acceptLanguageHeaders(languageCode),
    })
    .json<CommonRes<CreateUserOrderRes>>();

/**
 * 주문 상태.
 * PENDING 결제 전(결제창 이탈 포함, 다시 결제 가능) / PAYMENT_WAITING ATM·편의점 입금 대기 /
 * PAID 결제 완료 / CANCELED 취소(입금 기한 경과·장기 미결제) /
 * FAILED 결제 후 재고 부족 등으로 환불 대상
 */
export type UserOrderStatus =
  | "PENDING"
  | "PAYMENT_WAITING"
  | "PAID"
  | "CANCELED"
  | "FAILED";

/**
 * 결제 시도 상태.
 * REQUESTED 결제 중 / WAITING_DEPOSIT 입금 대기 / PAID 완료 /
 * FAILED · CANCELED · EXPIRED 결제 안 됨(같은 주문으로 다시 결제 가능)
 */
export type UserPaymentStatus =
  | "READY"
  | "REQUESTED"
  | "WAITING_DEPOSIT"
  | "PAID"
  | "FAILED"
  | "CANCELED"
  | "EXPIRED";

/** ATM 계좌 · 편의점 납부 코드. 입금 대기일 때만 있다 */
export interface UserPaymentDepositInfo {
  /** ECPay 결제수단. ATM_ 으로 시작하면 계좌이체, CVS_ 면 편의점 납부. 예: "ATM_LAND" */
  paymentType: string;
  /** ATM 은행 코드 */
  bankCode?: string;
  /** ATM 가상계좌 */
  account?: string;
  /** 편의점 납부 코드 */
  paymentNo?: string;
}

/** 결제 시도. 주문 상세의 가장 최근 시도와 결제 결과 조회가 공유한다 */
export interface UserOrderPayment {
  paymentId: number;
  method: UserOrderPaymentMethod;
  status: UserPaymentStatus;
  amount: number;
  /** PG 가 알려준 실제 결제수단 (Credit_CreditCard, ATM_LAND …) */
  pgPaymentType?: string | null;
  depositInfo?: UserPaymentDepositInfo | null;
  /** 입금 기한 (ATM · 편의점) */
  expireAt?: string | null;
  paidAt?: string | null;
  /** 실패 사유 코드 (PG 응답 코드) */
  failureCode?: string | null;
}

/** 발행 상태. PENDING 결제 전·발행 대기 / ISSUED 발행됨 / FAILED 발행 실패(서버가 다시 시도한다) */
export type UserOrderInvoiceStatus = "PENDING" | "ISSUED" | "FAILED";

/**
 * 환불 뒤 발표 정정 상태.
 * NONE 정정 없음 / PENDING 정정 대기 / VOIDED 作廢 / ALLOWANCED 折讓 / FAILED 정정 지연
 */
export type UserOrderInvoiceAdjustStatus =
  | "NONE"
  | "PENDING"
  | "VOIDED"
  | "ALLOWANCED"
  | "FAILED";

export interface UserOrderInvoiceInfo {
  type: UserOrderInvoiceType;
  status: UserOrderInvoiceStatus;
  /** 휴대폰 바코드 · 自然人憑證 */
  carrierNum?: string | null;
  loveCode?: string | null;
  companyTaxId?: string | null;
  companyName?: string | null;
  /** 발표번호. 결제가 확정돼 발행되면 채워진다. 예: "LY74004967" */
  invoiceNo?: string | null;
  invoiceDate?: string | null;
  /** 랜덤 번호 4자리 */
  randomNumber?: string | null;
  adjustStatus: UserOrderInvoiceAdjustStatus;
}

export interface UserOrderItem {
  orderItemId: number;
  productItemId: number;
  brandId: number;
  /** 주문 시점 브랜드명 */
  brandName: string;
  /** 주문 시점 상품명 */
  productName: string;
  optionText: string;
  /** 주문 시점 이미지 URL */
  imageUrl: string;
  unitPrice: number;
  /** 적용가 */
  unitDiscountPrice: number;
  quantity: number;
  totalPrice: number;
  /** 주문 시점의 배송 구분·예상 출고일. 출고처 입력 전 주문이면 null */
  dispatch: DispatchInfo | null;
  /** 취소가 확정된 수량. quantity 는 주문한 수량 그대로다 */
  canceledQuantity: number;
  /** 반품이 승인된 수량 */
  returnedQuantity: number;
  /** 자동 구매확정된 수량 */
  confirmedQuantity: number;
}

/** 취소 처리 방법. INSTANT_CANCEL 바로 취소 / CANCEL_REVIEW 확인 뒤 취소 / WITHDRAWAL 배송 시작 뒤 철회 */
export type UserOrderCancelKind =
  | "INSTANT_CANCEL"
  | "CANCEL_REVIEW"
  | "WITHDRAWAL";

/** 반품 처리 방법. RETURN 기한 안 / PRODUCT_ISSUE 기한(수령 다음 날부터 7일)이 지나 상품 문제만 */
export type UserOrderReturnKind = "RETURN" | "PRODUCT_ISSUE";

export type UserOrderRequestKind = UserOrderCancelKind | UserOrderReturnKind;

/** 주문 상세의 상품 줄. 목록 줄에 지금 신청할 수 있는 수량이 더 온다 */
export interface UserOrderDetailItem extends UserOrderItem {
  /** 처리를 기다리는 취소·반품 접수 수량 */
  requestedQuantity: number;
  /** 지금 취소를 신청할 수 있는 수량. 0 이면 취소할 수 없다 */
  cancelableQuantity: number;
  /** cancelableQuantity 를 모두 취소할 때의 처리 방법. 확정 문구는 cancel/preview 로 정한다 */
  cancelKind?: UserOrderRequestKind | null;
  /** 지금 반품을 신청할 수 있는 수량 (수령한 만큼). 0 이면 반품할 수 없다 */
  returnableQuantity: number;
  returnKind?: UserOrderReturnKind | null;
}

/** 박스 배송 상태. 화면에는 서버가 번역한 statusLabel 을 그대로 쓴다 */
export type UserOrderParcelStatus =
  | "PREPARING"
  | "KR_PREPARING"
  | "KR_SHIPPED"
  | "INTERNATIONAL_TRANSIT"
  | "CUSTOMS_CLEARANCE"
  | "TW_WAREHOUSE_RECEIVED"
  | "INSPECTING"
  | "SHIPPED"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "READY_FOR_PICKUP"
  | "DELIVERED"
  | "PICKUP_EXPIRED"
  | "POST_OFFICE_HOLD"
  | "DELIVERY_FAILED"
  | "DELIVERY_REFUSED"
  | "RETURN_IN_TRANSIT"
  | "RETURNED_TO_HUB"
  | "RETURN_READY_FOR_PICKUP"
  | "RETURN_COMPLETED"
  | "SHIPMENT_DELAYED"
  | "DELIVERY_DELAYED"
  | "STORE_RESELECTION"
  | "PACKAGE_OVERSIZED"
  | "PACKAGE_LOST"
  | "PACKAGE_DAMAGED"
  | "DELIVERY_EXCEPTION"
  | "LOGISTICS_CREATE_FAILED";

/** 박스 하나. 한 상품이 여러 박스에 나뉠 수 있다 */
export interface UserOrderParcel {
  parcelId: number;
  /** 주문 안에서의 박스 순서 (1부터) */
  boxNo: number;
  status: UserOrderParcelStatus;
  /** 박스 배송 상태 문구 (Accept-language 로 번역) */
  statusLabel: string;
  /** 대만 국내운송사 */
  carrier?: string | null;
  /** 대만 국내운송장 번호 */
  trackingNo?: string | null;
  /** 운송사에 넘긴 시각 */
  handedOverAt?: string | null;
  /** 실제 수령 시각. 수령 완료인데 null 이면 수령일을 아직 확인하지 못한 박스다 */
  deliveredAt?: string | null;
  /**
   * 자동 구매확정 시각이자 기한 안 반품 마감 (수령 다음 날부터 7일이 지난 대만 0시).
   * 수령일을 모르거나 확정이 보류된 박스, 취소됐거나 취소 중인 주문이면 null
   */
  confirmsAt?: string | null;
  items: { orderItemId: number; quantity: number }[];
}

export type UserOrderCancelReason =
  | "CHANGE_OF_MIND"
  | "CHANGE_OPTION"
  | "CHANGE_ADDRESS"
  | "CHANGE_PAYMENT"
  | "DELIVERY_DELAY"
  | "OTHER";

export type UserOrderReturnReason =
  | "CHANGE_OF_MIND"
  | "DEFECTIVE"
  | "WRONG_ITEM"
  | "DAMAGED"
  | "MISSING"
  | "NOT_AS_DESCRIBED"
  | "OTHER";

/** 환불 금액 내역 NT$ */
export interface UserOrderRefundBreakdown {
  productAmount: number;
  koreaShippingFee: number;
  domesticShippingFee: number;
  totalAmount: number;
}

/** 상품 단위 취소(CN)·반품(RF) 접수 */
export interface UserOrderRequest {
  requestId: number;
  /** 접수번호. 취소는 CN, 반품은 RF 로 시작한다 */
  requestNumber: string;
  type: "CANCEL" | "RETURN";
  kind: UserOrderRequestKind;
  /** REQUESTED 확인 중 / APPROVED 승인 (환불 진행은 refundStatus) / CLOSED 환불 없이 종료 */
  status: "REQUESTED" | "APPROVED" | "CLOSED";
  requestedAt: string;
  /** 승인·종료 시각 */
  handledAt?: string | null;
  /** REQUESTED 면 접수 때 안내한 예상액, APPROVED 면 확정액. 정해지지 않았거나 CLOSED 면 null */
  refund?: UserOrderRefundBreakdown | null;
  /** 이 접수로 시작된 환불의 상태. 승인 전이거나 돌려줄 금액이 0이면 null */
  refundStatus?: UserOrderRefundStatus | null;
  items: {
    orderItemId: number;
    quantity: number;
    reason?: UserOrderCancelReason | UserOrderReturnReason | null;
    reasonDetail?: string | null;
    /** 반품 기한이 지난 뒤 접수한 상품인지 */
    isOverdue: boolean;
  }[];
}

/**
 * 주문의 배송지. 편의점 픽업이면 주소 필드는 null 이고 cvsStore 에 매장이 온다
 * (스웨거 cvsStore 설명). shippingType 으로 좁힌다.
 */
export type UserOrderShippingInfo =
  | (UserOrderShipping & { shippingType: "HOME"; cvsStore?: null })
  | {
      shippingType: "CVS";
      recipientName: string;
      phone: string;
      postalCode: null;
      city: null;
      district: null;
      detailAddress: null;
      requestMessage?: null;
      cvsStore: CvsStore;
    };

/**
 * 배송 6단계. 결제·취소·환불 상태(status)와 독립이다.
 * INTERNATIONAL_SHIPPING 은 실제 국제운송이 시작된 때만이고, ARRIVED_TAIWAN 은 통관 완료와 다르다.
 */
export type UserOrderDeliveryStage =
  | "ORDER_CONFIRMED"
  | "PREPARING_ORDER"
  | "INTERNATIONAL_SHIPPING"
  | "ARRIVED_TAIWAN"
  | "LOCAL_DELIVERY"
  | "DELIVERED";

/** 환불 상태. REQUESTED·PROCESSING 진행 중 / COMPLETED 완료 / FAILED 처리 지연(고객센터 확인 중) */
export type UserOrderRefundStatus =
  | "REQUESTED"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED";

/** 가장 최근 환불 */
export interface UserOrderRefund {
  status: UserOrderRefundStatus;
  /** 이 환불의 금액 NT$. 결제 금액보다 작으면 부분 환불이다 */
  amount: number;
  /** 환불 접수 시각 */
  requestedAt: string;
  /** 환불 완료 시각. 카드 명세서 반영은 카드사에 따라 더 걸릴 수 있다 */
  completedAt?: string | null;
}

export interface GetUserOrderDetailRes {
  orderId: number;
  orderNumber: string;
  status: UserOrderStatus;
  paymentMethod?: UserOrderPaymentMethod;
  /** 결제수단 이름 (번역됨). 고객이 고른 수단을 알면 괄호로 붙는다. 예: "ECPay (信用卡)" */
  paymentMethodLabel: string;
  totalProductAmount: number;
  /** 청구된 배송비 */
  shippingFee: number;
  /** shippingFee 중 한국배송비 NT$. 없으면 0 */
  koreaShippingFee: number;
  /** shippingFee 중 대만 국내 배송비 NT$ */
  domesticShippingFee: number;
  /** 배송비를 매긴 박스 수. 새 요금 전 주문은 null */
  shippingBoxCount?: number | null;
  isRemoteIsland: boolean;
  /** 주문 시점의 무료배송 임계금액 */
  freeShippingThreshold: number;
  /** 국제배송비 지원 할인액 스냅샷(NT$). 없으면 0 */
  internationalDiscount: number;
  totalAmount: number;
  /** 주문 상태 문구 (Accept-language 로 번역) */
  statusLabel: string;
  deliveryStage: UserOrderDeliveryStage;
  /** 배송 단계 문구 */
  deliveryStageLabel: string;
  /** 진행바 위치 (1~6) */
  deliveryStep: number;
  orderedAt: string;
  paidAt?: string | null;
  /** 가장 최근 결제 시도. 결제를 시작하기 전이면 null */
  payment?: UserOrderPayment | null;
  /** 전자발표. 결제가 확정되면 서버가 발행해 invoiceNo 가 채워진다 */
  invoice?: UserOrderInvoiceInfo | null;
  items: UserOrderDetailItem[];
  /** 상품 단위 취소·반품 접수 (최신순) */
  requests: UserOrderRequest[];
  /** 박스를 나누지 않은 주문의 자동 구매확정 시각. 박스가 있으면 null 이고 parcels[].confirmsAt 을 본다 */
  confirmsAt?: string | null;
  /**
   * 박스별 배송 상태. 박스를 나누기 전이면 빈 배열이고 그때는 deliveryStage 를 보여 준다.
   * 박스가 있으면 deliveryStage 는 가장 뒤처진 박스나 아직 담지 않은 상품을 따른다
   */
  parcels: UserOrderParcel[];
  shipping: UserOrderShippingInfo;
  /** 실제 수령·배송 완료 시각. 배송 완료 전이면 null */
  deliveredAt?: string | null;
  /** 대만 국내운송사 */
  localCarrier?: string | null;
  /** 대만 국내운송장 번호 */
  localTrackingNo?: string | null;
  /**
   * 취소·계약해제 신청 버튼을 보여도 되는지. 결제 완료 주문이면 발주·해외배송·수령 뒤에도
   * true 다. 이미 접수했으면 false
   */
  canRequestCancel: boolean;
  /**
   * 24시간 간편취소 구간인지(서버 시각 기준). 안내 문구만 바꾸는 값이다 — false 여도
   * canRequestCancel 이 true 면 신청 경로를 숨기지 않는다
   */
  isQuickCancelPeriod: boolean;
  /** 간편취소 구간이 끝나는 시각 (결제 완료 + 24시간) */
  quickCancelUntil?: string | null;
  /** 취소·계약해제를 접수한 시각. 접수 전이면 null */
  cancellationRequestedAt?: string | null;
  /**
   * 가장 최근 환불. 시작되지 않았으면 null. 결제 후 24시간 안 · 발주 전에 취소를 신청하면
   * 신청 직후에 생긴다(자동 환불). 전액 환불이면 status 가 CANCELED, 부분 환불이면 PAID 그대로다
   */
  refund?: UserOrderRefund | null;
  /** 지금까지 환불이 완료된 합계 NT$. 부분 환불이 여러 번이면 더한 값. 없으면 0 */
  refundedAmount: number;
}

export interface GetUserOrderDetailReq extends PublicLanguageCode {
  orderId: number;
}

/**
 * @description 주문 상세 조회. 언어는 statusLabel · deliveryStageLabel 문구에 쓰인다.
 */
export const getUserOrderDetail = ({
  orderId,
  languageCode,
}: GetUserOrderDetailReq) =>
  api
    .get(`user/order/${orderId}`, {
      searchParams: {
        languageCode,
      },
    })
    .json<CommonRes<GetUserOrderDetailRes>>();

/**
 * 주문 목록 필터. ALL 전체 / IN_PROGRESS 입금 대기·배송 전~배송 중 /
 * COMPLETED 배송 완료 / CANCELED 취소·환불 대상
 */
export type UserOrderListStatusFilter =
  | "ALL"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELED";

export interface GetUserOrderListReq extends PublicLanguageCode {
  /** 기본 ALL. 결제 전(PENDING) 주문은 어느 필터에도 나오지 않는다 */
  status?: UserOrderListStatusFilter;
  /** 최근 N개월만. 생략하면 전체 기간 */
  months?: number;
  /** 기본 1 */
  page?: number;
  /** 페이지 크기. 기본 10, 최대 50 */
  count?: number;
}

export interface UserOrderListItem {
  orderId: number;
  orderNumber: string;
  orderedAt: string;
  paidAt?: string | null;
  /** 결제 전(PENDING) 주문은 목록에 나오지 않는다 */
  status: Exclude<UserOrderStatus, "PENDING">;
  /** 주문 상태 문구 (Accept-language 로 번역) */
  statusLabel: string;
  /** 취소·환불은 이 값에 섞지 않고 status 로 본다 */
  deliveryStage: UserOrderDeliveryStage;
  /** 배송 단계 문구 */
  deliveryStageLabel: string;
  /** 진행바 위치 (1~6) */
  deliveryStep: number;
  /** 최종 결제 금액 NT$ */
  totalAmount: number;
  /** 국제배송비 지원 할인액 NT$ */
  internationalDiscount: number;
  representativeProductName?: string | null;
  representativeImageUrl?: string | null;
  representativeOptionText?: string | null;
  /** 주문 상품 라인 수 ("외 N건" 계산용) */
  itemCount: number;
  /** 주문 상품 전부 (담은 순). 개당 가격은 unitDiscountPrice */
  items: UserOrderItem[];
  /** 취소·계약해제가 접수된 주문인지. 배송 진행바에 섞지 않고 배지로 보여준다 */
  cancellationRequested: boolean;
  /** 박스별 배송 상태. 상품 줄에는 orderItemId 가 같은 박스의 statusLabel 을 보여 준다. 나누기 전이면 빈 배열 */
  parcels: UserOrderParcel[];
}

export interface GetUserOrderListRes {
  total: number;
  list: UserOrderListItem[];
}

/**
 * @description 내 주문 목록 (주문조회). 최신 주문부터 내려오며 결제 전(PENDING) 주문은 빠진다.
 */
export const getUserOrderList = ({
  status,
  months,
  page,
  count,
  languageCode,
}: GetUserOrderListReq) =>
  api
    .get("user/order", {
      searchParams: {
        status,
        months,
        page,
        count,
        languageCode,
      },
    })
    .json<CommonRes<GetUserOrderListRes>>();

export interface PostUserOrderPaymentReq extends PublicLanguageCode {
  orderId: number;
}

export interface PostUserOrderPaymentRes {
  paymentId: number;
  method: UserOrderPaymentMethod;
  /**
   * ECPAY — 이 URL 로 브라우저를 보낸다. LINE 안이면 외부 브라우저로 연다
   * (LIFF: liff.openWindow({ url, external: true }), 그 밖 LINE 인앱: ?openExternalBrowser=1).
   * 30분 안에 한 번만 열 수 있다
   */
  handoffUrl?: string | null;
  /**
   * LINE_PAY — 결제 페이지(웹). LINE 밖에서 연다(데스크톱·휴대폰 브라우저). Slack 같은 다른 앱의
   * 인앱 브라우저에서는 "LINE 앱 업데이트" 화면에 막힌다. 약 20분 유효
   */
  paymentUrl?: string | null;
  /** LINE_PAY — LINE 안에서 여는 결제 페이지(`line://`). 외부 브라우저로 넘기지 않는다 */
  appUrl?: string | null;
  /** 로그인 없이 결제 결과를 보는 토큰. 결제 후 결과 페이지(?h=)로 넘어오는 값과 같다 */
  resultToken: string;
}

/**
 * @description 결제 시작 (주문 생성 직후 · 결제창 이탈 후 다시 결제).
 *
 * 주문(PENDING)의 결제수단으로 결제를 시작하며 이때 재고를 잡는다 — 모자라면 409
 * (data.productVariantIds)이고 PG 로 넘어가지 않는다. 진행 중인 이전 시도가 있으면 취소로
 * 닫고 새로 만든다. 결제가 끝나면 브라우저는 `{STOREFRONT}/payment/result?h={resultToken}`
 * 으로 돌아온다. Accept-language 는 ECPay 결제창 언어다.
 */
export const postUserOrderPayment = ({
  orderId,
  languageCode,
}: PostUserOrderPaymentReq) =>
  api
    .post(`user/order/${orderId}/payment`, {
      headers: acceptLanguageHeaders(languageCode),
    })
    .json<CommonRes<PostUserOrderPaymentRes>>();

/** 환불 금액 미리보기·신청에 쓰는 상품 한 줄 */
export interface UserOrderCancelItemReq {
  orderItemId: number;
  quantity: number;
  /** 상품마다 하나, 고르지 않아도 된다 */
  reason?: UserOrderCancelReason | null;
  /** 상세 사유 (500자). reason 이 OTHER 일 때만 저장된다 */
  reasonDetail?: string | null;
}

export interface PostUserOrderCancelPreviewReq extends PublicLanguageCode {
  orderId: number;
  items: Pick<UserOrderCancelItemReq, "orderItemId" | "quantity">[];
}

export interface PostUserOrderCancelPreviewRes {
  kind: UserOrderCancelKind;
  /** INSTANT_CANCEL 이면 확정, CANCEL_REVIEW 면 예상 금액. WITHDRAWAL 이면 관리자가 정하므로 null */
  refund?: UserOrderRefundBreakdown | null;
}

/**
 * @description 취소 환불 금액 미리보기. DB 를 바꾸지 않는다. 고른 상품·수량이 바뀔 때마다 다시
 * 부른다. 배송비는 줄어든 만큼만 돌려주고 늘어도 더 받지 않는다. 409 는 취소할 수 있는 수량 초과
 * (data.items 에 상품별 availableQuantity)
 */
export const postUserOrderCancelPreview = ({
  orderId,
  items,
  languageCode,
}: PostUserOrderCancelPreviewReq) =>
  api
    .post(`user/order/${orderId}/cancel/preview`, {
      headers: acceptLanguageHeaders(languageCode),
      json: { items },
    })
    .json<CommonRes<PostUserOrderCancelPreviewRes>>();

export interface PostUserOrderCancelReq extends PublicLanguageCode {
  orderId: number;
  /** 신청 창을 열 때 한 번 만든 UUID. 같은 값으로 다시 보내면 처음 접수를 돌려준다 */
  requestKey: string;
  /** 고객에게 보여 준 미리보기의 refund.totalAmount. refund 가 null 이었으면 null */
  expectedRefundAmount: number | null;
  items: UserOrderCancelItemReq[];
}

/**
 * @description 상품 단위 취소 신청. 한 번에 고른 상품은 접수번호 하나로 묶이고 가장 까다로운 처리
 * 방법을 따른다. 409 는 수량 초과(data.items) · 안내한 환불액과 다름(data.preview 에 새 미리보기) ·
 * 결제 완료 주문이 아님. 환불이 FAILED 여도 취소는 확정이다
 */
export const postUserOrderCancel = ({
  orderId,
  requestKey,
  expectedRefundAmount,
  items,
  languageCode,
}: PostUserOrderCancelReq) =>
  api
    .post(`user/order/${orderId}/cancel`, {
      headers: acceptLanguageHeaders(languageCode),
      json: { requestKey, expectedRefundAmount, items },
    })
    .json<CommonRes<UserOrderRequest>>();

export interface UserOrderReturnItemReq {
  orderItemId: number;
  quantity: number;
  /** 기한이 지난 상품(returnKind=PRODUCT_ISSUE)은 CHANGE_OF_MIND 로 접수할 수 없다 */
  reason?: UserOrderReturnReason | null;
  /** 상세 사유 (500자). reason 이 OTHER 일 때만 저장된다 */
  reasonDetail?: string | null;
}

export interface PostUserOrderReturnReq extends PublicLanguageCode {
  orderId: number;
  /** 신청 창을 열 때 한 번 만든 UUID */
  requestKey: string;
  items: UserOrderReturnItemReq[];
}

/**
 * @description 반품 신청. 수령한 상품만 된다. 미리보기도 금액도 없고 환불액은 관리자가 확인한 뒤
 * 정한다. 409 는 수량 초과(data.items) · 기한 지난 단순 변심(data.orderItemIds) · 결제 완료 주문이 아님
 */
export const postUserOrderReturn = ({
  orderId,
  requestKey,
  items,
  languageCode,
}: PostUserOrderReturnReq) =>
  api
    .post(`user/order/${orderId}/return`, {
      headers: acceptLanguageHeaders(languageCode),
      json: { requestKey, items },
    })
    .json<CommonRes<UserOrderRequest>>();
