import { isHTTPError, isTimeoutError } from "ky";

import type { ShippingUnavailableReason } from "@shared/services/shipping";

/**
 * 서버가 에러 응답 본문으로 내려주는 공통 shape.
 * swagger 의 4xx/5xx 응답이 모두 이 형태다.
 */
/** 일부 4xx 가 본문 `data` 로 더 주는 정보 */
export interface ApiErrorData {
  /** 400 — 어느 입력 칸이 틀렸는지 (예: carrierNum · loveCode · companyTaxId · storeToken) */
  field?: string;
  /** 409 — 재고가 모자란 SKU */
  productVariantIds?: number[];
  /** 409 — 주문을 만들 때 고른 방법으로 보낼 수 없는 이유 */
  shippingUnavailableReason?: ShippingUnavailableReason;
  /** 409 — 배송할 수 없는 원인이 된 상품 아이템 */
  productItemIds?: number[];
  /** 409 — 취소·반품할 수 있는 수량보다 많이 고른 상품 (상품별 지금 가능한 수량) */
  items?: { orderItemId: number; availableQuantity: number }[];
  /** 409 — 안내한 환불액이 지금 계산과 달라 새로 계산한 취소 미리보기 */
  preview?: {
    kind: "INSTANT_CANCEL" | "CANCEL_REVIEW" | "WITHDRAWAL";
    refund?: {
      productAmount: number;
      koreaShippingFee: number;
      domesticShippingFee: number;
      totalAmount: number;
    } | null;
  };
  /** 409 — 반품 기한이 지났는데 단순 변심으로 고른 상품 */
  orderItemIds?: number[];
}

export interface ApiErrorBody {
  message?: string;
  code?: string;
  traceId?: string;
  data?: ApiErrorData;
}

export interface ErrorInfo {
  /** 서버가 응답한 HTTP 에러인지. true 면 status 를 신뢰할 수 있다. */
  isHttp: boolean;
  /** ky 타임아웃인지. 응답 자체가 없어 status·본문이 없다. */
  isTimeout: boolean;
  status?: number;
  url?: string;
  /**
   * 사용자에게 보여줄 메시지.
   *
   * 없을 수 있다 — 그 경우 호출부가 자기 i18n 문구로 대체해야 한다.
   * 이 유틸은 번역되지 않은 문구를 만들어내지 않는다.
   */
  message?: string;
  code?: string;
  traceId?: string;
  /** 서버가 본문 `data` 로 준 부가 정보. readErrorInfo 만 채운다 */
  data?: ApiErrorData;
}

/** 빈 문자열은 메시지가 없는 것으로 취급한다. */
const toMessage = (error: unknown): string | undefined => {
  if (error instanceof Error) return error.message || undefined;
  if (typeof error === "string") return error || undefined;
  return undefined;
};

/**
 * 응답 본문을 읽지 않고 즉시 얻을 수 있는 정보만 추출한다.
 *
 * `message` 는 ky 가 만든 문구(`Request failed with status code 409: ...`)라
 * 사용자에게 보여줄 만하지 않다. 서버가 준 문구가 필요하면 readErrorInfo 를 쓴다.
 *
 * catch 블록은 `unknown` 을 주므로 어떤 값이 와도 던지지 않는다.
 */
export const getErrorInfo = (error: unknown): ErrorInfo => {
  if (isHTTPError(error)) {
    return {
      isHttp: true,
      isTimeout: false,
      status: error.response?.status,
      url: error.response?.url,
      message: toMessage(error),
    };
  }

  return {
    isHttp: false,
    isTimeout: isTimeoutError(error),
    message: toMessage(error),
  };
};

/**
 * 본문을 한 번만 읽을 수 있으므로 clone 해서 읽는다.
 * 호출부가 같은 응답을 다시 읽어도 문제 없게 남겨둔다.
 */
const readApiErrorBody = async (
  response: Response | undefined,
): Promise<ApiErrorBody | null> => {
  if (!response) return null;

  try {
    const data: unknown = await response.clone().json();
    if (!data || typeof data !== "object") return null;
    return data as ApiErrorBody;
  } catch {
    // 본문이 비었거나 JSON 이 아니다. 그것 자체는 오류가 아니다.
    return null;
  }
};

/**
 * 응답 본문까지 읽어 서버가 준 message·code·traceId 를 채운다.
 *
 * 서버 문구가 ky 의 기본 문구보다 구체적이므로 있으면 그것을 쓴다.
 * 본문을 읽을 수 없으면 getErrorInfo 와 같은 결과를 돌려준다.
 */
export const readErrorInfo = async (error: unknown): Promise<ErrorInfo> => {
  const info = getErrorInfo(error);
  if (!isHTTPError(error)) return info;

  const body = await readApiErrorBody(error.response);
  if (!body) return info;

  return {
    ...info,
    message: body.message ?? info.message,
    code: body.code,
    traceId: body.traceId,
    data: body.data,
  };
};
