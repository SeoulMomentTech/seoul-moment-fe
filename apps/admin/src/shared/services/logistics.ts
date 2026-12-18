import {
  type AdminOrderDeliveryStage,
  type AdminOrderId,
  type AdminOrderParcelId,
  type AdminOrderParcelStatus,
} from "./order";
import { type ApiResponse, type SortDirection } from "./types";

import { fetcher } from ".";

/**
 * ECPay 배송 채널.
 * UNIMARTC2C 7-ELEVEN C2C / UNIMART 7-ELEVEN B2C / FAMIC2C 全家 C2C / FAMI 全家 B2C / POST 우체국
 */
export type AdminLogisticsChannel =
  | "UNIMARTC2C"
  | "UNIMART"
  | "FAMIC2C"
  | "FAMI"
  | "POST";

/** 박스를 접수할 수 없거나 접수가 실패한 이유 */
export type AdminParcelFailureReason =
  | "CHANNEL_DISABLED"
  | "CHANNEL_MISMATCH"
  | "PRODUCT_RESTRICTED"
  | "REMOTE_ISLAND"
  | "INVALID_AMOUNT"
  | "MISSING_WEIGHT"
  | "OVER_WEIGHT"
  | "NO_PARCEL"
  | "ALREADY_REGISTERED"
  | "HANDED_OVER"
  | "ORDER_CLOSED"
  | "SENDER_REQUIRED"
  | "INVALID_RECIPIENT"
  | "REJECTED"
  | "RESULT_UNKNOWN";

/**
 * REQUESTED 결과 확인 전(다시 접수하면 조회부터 한다) / CREATED 접수됨 /
 * FAILED 거절됨 / CANCELED 취소함
 */
export type AdminParcelRegistrationStatus =
  | "REQUESTED"
  | "CREATED"
  | "FAILED"
  | "CANCELED";

/** 채널별 분실 보상 한도 (NT$). 설정하지 않은 채널은 null */
export type AdminLogisticsCompensationLimits = Partial<
  Record<AdminLogisticsChannel, number | null>
>;

/** 박스의 마지막 ECPay 접수 기록 */
export interface AdminParcelRegistration {
  channel: AdminLogisticsChannel;
  status: AdminParcelRegistrationStatus;
  /** 우리 물류 거래번호 */
  merchantTradeNo: string;
  /** ECPay 물류 거래번호 (AllPayLogisticsID) */
  logisticsId: string | null;
  /** 접수한 수령 매장 ID */
  receiverStoreId: string | null;
  /** 접수가 거절되거나 무효가 된 이유 (중국어 원문). 무효는 다시 접수하면 된다 */
  failureMessage: string | null;
  /** ECPay 가 마지막으로 알린 상태 코드 원본 */
  lastStatusCode: string | null;
  /** ECPay 상태 원문. 알림이 아니라 조회로 알았으면 null */
  lastStatusMessage: string | null;
  /** 마지막 상태가 일어난 시각. 조회로 알았으면 비어 있을 수 있다 */
  lastStatusAt: string | null;
  /** 접수 시점 발송인 이름 */
  senderName: string;
  requestedAt: string;
}

/** 박스를 보낼 수 있는 채널 하나 */
export interface AdminParcelChannel {
  channel: AdminLogisticsChannel;
  /** 이 방식으로 접수할 수 있는지 */
  isAvailable: boolean;
  /** 접수할 수 없는 이유 */
  unavailableReason: AdminParcelFailureReason | null;
  /** 이 채널의 분실 보상 한도 (NT$). 설정하지 않았으면 null */
  compensationLimit: number | null;
  /** 보상 한도를 넘는 금액 (NT$). 0 보다 크면 경고를 띄운다. 접수를 막지는 않는다 */
  exceededAmount: number;
}

/** 박스의 상품 금액 · ECPay 접수 기록 · 쓸 수 있는 채널. parcelId 로 order.parcels 와 잇는다 */
export interface AdminParcelLogistics {
  parcelId: AdminOrderParcelId;
  /** 박스에 담긴 상품 금액 합 (NT$). 분실 보상·신고 기준이다 */
  goodsAmount: number;
  /** 박스 무게 합 (g). 주문 때 무게가 없던 상품이 있으면 null */
  weightG: number | null;
  /**
   * 발송 금지. 주문이 취소·환불됐거나 진행 중이거나, 취소한 상품이 아직 담겨 있다.
   * 접수·출력·배송 시작이 409 로 막힌다
   */
  isShippingBlocked: boolean;
  /** 자동 구매확정을 보류한 박스인지. PATCH /admin/order/parcel/:parcelId 로 바꾼다 */
  isConfirmationHeld: boolean;
  /** 마지막 접수 기록. 접수한 적이 없으면 null */
  registration: AdminParcelRegistration | null;
  /** 고객이 고른 수령 방법에 맞는 채널들. Hi-Life 는 자동 접수가 없어 빈 배열 */
  channels: AdminParcelChannel[];
}

export interface GetAdminLogisticsSettingResponse {
  enabledChannels: AdminLogisticsChannel[];
  compensationLimits: AdminLogisticsCompensationLimits;
  senderName: string | null;
  senderCellphone: string | null;
  senderCompanyName: string | null;
  senderZipCode: string | null;
  senderAddress: string | null;
}

/** 보낸 필드만 바뀐다 */
export interface PatchAdminLogisticsSettingRequest {
  /**
   * ECPay 계약이 끝난 채널만 켠다. 편의점 브랜드의 채널을 모두 끄면 고객이 그 편의점을 고를 수 없다.
   * POST 는 관리자 자동 접수만 켜고 끈다
   */
  enabledChannels?: AdminLogisticsChannel[];
  /** 통째로 바뀐다 — 안 보낸 채널은 한도가 없어진다 */
  compensationLimits?: AdminLogisticsCompensationLimits;
  /** 발송인 실명. 중문 2–5자 또는 영문 4–10자. 회사명은 쓸 수 없다 */
  senderName?: string;
  /** 발송인 휴대폰 (09 + 8자리) */
  senderCellphone?: string;
  /** 회사명 (관리용. ECPay 로 보내지 않는다) */
  senderCompanyName?: string;
  /** 발송지 우편번호 (우체국 접수에 필요) */
  senderZipCode?: string;
  /** 발송지 주소 7–60자 (우체국 접수에 필요) */
  senderAddress?: string;
}

/** TO_REGISTER 접수할 박스 / REGISTERED 접수한 박스 / PROBLEM 문제가 있는 박스 */
export type AdminLogisticsParcelFilter =
  | "TO_REGISTER"
  | "REGISTERED"
  | "PROBLEM";

export interface GetAdminLogisticsParcelListParams {
  page?: number;
  count?: number;
  /** 주문번호 · 받는 분 · 운송장 번호 */
  search?: string;
  sort?: SortDirection;
  filter: AdminLogisticsParcelFilter;
  deliveryStage?: AdminOrderDeliveryStage;
}

export interface AdminLogisticsParcelItem {
  orderItemId: number;
  productName: string | null;
  optionText: string | null;
  quantity: number;
}

/** 배송 접수 화면의 박스 한 줄 */
export interface AdminLogisticsParcel extends AdminParcelLogistics {
  orderId: AdminOrderId;
  orderNumber: string;
  status: AdminOrderParcelStatus;
  statusLabel: string;
  carrier: string | null;
  trackingNo: string | null;
  shippingType: "HOME" | "CVS";
  recipientName: string;
  /** 편의점이면 매장명과 번호, 주소배송이면 주소 */
  destination: string;
  items: AdminLogisticsParcelItem[];
}

export interface GetAdminLogisticsParcelListResponse {
  total: number;
  list: AdminLogisticsParcel[];
}

export interface PostAdminParcelRegisterRequest {
  /** 접수할 박스 (1~20개). 박스마다 따로 성공·실패한다 */
  parcels: Array<{
    parcelId: AdminOrderParcelId;
    /** 박스의 channels 중 isAvailable 이 true 인 것 */
    channel: AdminLogisticsChannel;
  }>;
}

/** 박스 하나의 접수 결과 */
export interface AdminParcelRegisterResult {
  parcelId: AdminOrderParcelId;
  isSuccess: boolean;
  /** 대만 국내운송장 번호. 박스에도 같이 저장된다 */
  trackingNo: string | null;
  /** RESULT_UNKNOWN 은 실패가 아니라 확인 전이다 — 3분 뒤 다시 보내면 조회부터 한다 */
  failure: AdminParcelFailureReason | null;
  /** ECPay 가 준 사유 (중국어 원문) 또는 부족한 값 */
  message: string | null;
}

export interface AdminParcelRegisterResultList {
  total: number;
  list: AdminParcelRegisterResult[];
}

export interface PostAdminParcelPrintRequest {
  /** 출력할 박스 ID (1~100개). 접수(CREATED)되지 않은 박스가 있으면 409 */
  parcelIds: AdminOrderParcelId[];
  /** 1 = A4, 2 = A6 감열 라벨. 7-ELEVEN C2C 와 우체국만 따른다. 생략하면 1 */
  printMode?: 1 | 2;
}

/** 채널 하나의 운송장 출력 form. target="_blank" 인 form POST 로 새 창에 보낸다 */
export interface AdminParcelPrintForm {
  channel: AdminLogisticsChannel;
  parcelIds: AdminOrderParcelId[];
  /** form POST 로 보낼 ECPay 주소 */
  action: string;
  /** form 의 hidden input 들. 이름·값을 그대로 넣는다 */
  fields: Record<string, string>;
}

export interface PostAdminParcelPrintResponse {
  total: number;
  list: AdminParcelPrintForm[];
}

export interface PostAdminOrderCvsStoreRequest {
  /** 전자지도에서 새로 고른 매장의 토큰. 원래와 같은 편의점 브랜드만 된다 */
  cvsStoreToken: string;
}

/**
 * @description 배송 접수 설정 조회 (채널 · 발송인 · 보상 한도)
 * Swagger: AdminLogisticsController_getAdminLogisticsSetting
 */
export const getAdminLogisticsSetting = () =>
  fetcher.get<ApiResponse<GetAdminLogisticsSettingResponse>>(
    "/admin/logistics/setting",
  );

/**
 * @description 배송 접수 설정 수정. 보낸 필드만 바뀐다. 발송인을 바꿔도 이미 접수한 박스의
 * 발송인은 그대로다
 * Swagger: AdminLogisticsController_patchAdminLogisticsSetting
 */
export const updateAdminLogisticsSetting = (
  payload: PatchAdminLogisticsSettingRequest,
) => fetcher.patch("/admin/logistics/setting", payload);

/**
 * @description 배송 접수 화면의 박스 목록
 * Swagger: AdminLogisticsController_getAdminLogisticsParcelList
 */
export const getAdminLogisticsParcelList = (
  params: GetAdminLogisticsParcelListParams,
) =>
  fetcher.get<ApiResponse<GetAdminLogisticsParcelListResponse>>(
    "/admin/logistics/parcel",
    { params },
  );

/**
 * @description ECPay 배송 접수 (최대 20개). 일부가 실패해도 200 이고 박스마다 결과가 온다.
 * 접수만으로는 배송 상태가 바뀌지 않는다 (운송사에 넘길 때 박스 상태를 SHIPPED 로 바꾼다)
 * Swagger: AdminLogisticsController_postAdminLogisticsParcelRegister
 */
export const createAdminParcelRegistration = (
  payload: PostAdminParcelRegisterRequest,
) =>
  fetcher.post<ApiResponse<AdminParcelRegisterResultList>>(
    "/admin/logistics/parcel/register",
    payload,
  );

/**
 * @description 운송장 출력 form. 채널마다 form 이 하나씩 온다. 출력할 때마다 다시 받는다
 * (iframe 안에서는 열리지 않는다)
 * Swagger: AdminLogisticsController_postAdminLogisticsParcelPrint
 */
export const createAdminParcelPrint = (payload: PostAdminParcelPrintRequest) =>
  fetcher.post<ApiResponse<PostAdminParcelPrintResponse>>(
    "/admin/logistics/parcel/print",
    payload,
  );

/**
 * @description ECPay 접수 취소. 운송사에 넘기기 전만 된다. 7-ELEVEN C2C 외 채널은 우리 기록만
 * 닫으므로 이미 뽑은 운송장은 버려야 한다
 * Swagger: AdminLogisticsController_deleteAdminLogisticsParcelRegistration
 */
export const deleteAdminParcelRegistration = (parcelId: AdminOrderParcelId) =>
  fetcher.delete(`/admin/logistics/parcel/${parcelId}/registration`);

/**
 * @description 편의점 수령 매장 재지정. 주문의 매장은 바로 바뀌고, 이미 접수한 박스는 ECPay 에
 * 변경을 요청한 결과가 박스별로 온다. 배송비는 다시 계산하지 않는다
 * Swagger: AdminLogisticsController_postAdminLogisticsOrderStore
 */
export const updateAdminOrderCvsStore = (
  orderId: AdminOrderId,
  payload: PostAdminOrderCvsStoreRequest,
) =>
  fetcher.post<ApiResponse<AdminParcelRegisterResultList>>(
    `/admin/logistics/order/${orderId}/store`,
    payload,
  );
