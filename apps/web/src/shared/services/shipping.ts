import type { CommonRes } from "./";
import { api } from "./";

export interface GetShippingPolicyRes {
  /** 본섬 배송비 */
  baseFee: number;
  /** 외섬 정상 배송비. 프로모션 중이면 실제로는 baseFee 가 적용된다 */
  remoteIslandFee: number;
  /** true 면 외섬에도 baseFee 가 적용된다 */
  remoteIslandPromotion: boolean;
  /** 무료배송 임계금액. 본섬·외섬 구분 없이 적용된다. 0 이면 무료배송이 없다 (안내를 숨긴다) */
  freeShippingThreshold: number;
  /** 박스 단위 새 요금(한국배송비 + 편의점·우체국)을 쓰는지 */
  isBoxFeeEnabled: boolean;
  /** 편의점 박스당 요금 (새 요금) */
  cvsBoxFee: number;
  /** 한국배송비 기본요금, 5kg 까지 (새 요금) */
  koreaBaseFee: number;
}

/**
 * 고른 방법으로 보낼 수 없는 이유.
 * MISSING_PRODUCT_INFO 상품 정보 미입력 / OVER_SIZE · OVER_WEIGHT · OVER_AMOUNT 상품 1개가
 * 크기·무게·박스당 금액 초과 / UNSUPPORTED_STORE 보내지 않는 편의점 /
 * PRODUCT_RESTRICTED 이 방법으로 보낼 수 없는 상품이 있음 (어느 상품인지는 상품 id 목록으로 온다)
 */
export type ShippingUnavailableReason =
  | "MISSING_PRODUCT_INFO"
  | "OVER_SIZE"
  | "OVER_WEIGHT"
  | "OVER_AMOUNT"
  | "UNSUPPORTED_STORE"
  | "PRODUCT_RESTRICTED";

/** 배송비 내역. 장바구니 조회와 주문서 미리보기가 같은 필드를 내려준다 */
export interface ShippingFeeBreakdown {
  /** 한국배송비 NT$ (한국 → 대만). 한국 출고 상품이 없거나 새 요금이 꺼져 있으면 0 */
  koreaShippingFee: number;
  /** 대만 국내 배송비 NT$. koreaShippingFee 와 더하면 전체 배송비다 */
  domesticShippingFee: number;
  /** 보낼 수 있으면 null. 값이 있으면 배송비가 확정되지 않아 주문할 수 없다 */
  shippingUnavailableReason: ShippingUnavailableReason | null;
  /** 위 이유를 만든 상품 (productItemId). 따로 주문하거나 빼라고 안내할 때 쓴다. 상품 탓이 아니면 빈 배열 */
  shippingUnavailableProductItemIds: number[];
}

/** 배송 구분·예상 출고일. 상품 상세·장바구니·주문이 공유한다 */
export interface DispatchInfo {
  /** 해외배송(한국 출고) 여부. false 면 대만배송 */
  isOverseas: boolean;
  /** 예상 출고 최소일 (달력일). 입력 전이면 null */
  minDays: number | null;
  /** 예상 출고 최대일 (달력일). 입력 전이면 null */
  maxDays: number | null;
  /** 화면에 그대로 보여 줄 문구 (Accept-language 로 번역) */
  label: string;
}

/**
 * @description 배송비 정책 조회
 *
 * 상품 상세·장바구니의 배송비 안내를 프론트에 하드코딩하지 않으려고 요율을 내려준다.
 * 상세 v1 에서 `shippingCost` 가 빠진 자리를 이 값으로 안내한다.
 */
export const getShippingPolicy = () =>
  api.get("shipping-policy").json<CommonRes<GetShippingPolicyRes>>();
