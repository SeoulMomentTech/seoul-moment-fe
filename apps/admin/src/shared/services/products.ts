import { type AdminLogisticsChannel } from "./logistics";
import { type ApiResponse, type SortDirection } from "./types";

import { fetcher } from ".";

export type AdminProductItemSort = SortDirection;

export type AdminProductItemId = Branded<number, "AdminProductItemId">;

export type AdminProductId = Branded<number, "AdminProductId">;

/** 출고처 (제조국과 별개). KOREA 는 해외배송, 나머지는 대만배송으로 보인다 */
export type AdminProductItemShipFrom =
  | "KOREA"
  | "TAIWAN_WAREHOUSE"
  | "TAIWAN_PARTNER";

/**
 * 출고처·예상 출고일·포장 정보. 입력 전이면 null 이다. 새 요금(boxFeeEnabled)을 켜면
 * 출고처·무게·포장 크기가 빈 상품은 주문할 수 없다
 */
export interface AdminProductItemShippingSpec {
  shipFrom: AdminProductItemShipFrom | null;
  /** 예상 출고 최소일 (달력일). 최대일과 함께 넣는다 */
  dispatchMinDays: number | null;
  /** 예상 출고 최대일 (달력일) */
  dispatchMaxDays: number | null;
  /** 포장 포함 무게 (g). 옵션이 달라도 상품 하나에 값 하나 */
  weightG: number | null;
  /** 포장 크기 (cm, 소수는 올림). 세 변을 함께 넣는다 */
  packageLengthCm: number | null;
  packageWidthCm: number | null;
  packageHeightCm: number | null;
  /**
   * 이 상품을 보낼 수 없는 배송 채널. 빈 배열·null 이면 모두 가능 (기본). 켜진 채널이 전부 막힌
   * 편의점 브랜드는 고객이 고를 수 없고, 관리자 접수도 막힌다
   */
  blockedChannels?: AdminLogisticsChannel[] | null;
}

export interface AdminProductItem extends AdminProductItemShippingSpec {
  id: AdminProductItemId;
  productId: AdminProductId;
  /** 상품 이름 (한국어) */
  productName: string | null;
  imageUrl: string;
  colorCode: string;
  price: number;
  discountPrice: number;
  createDate: string;
  updateDate: string;
}

export interface AdminProductItemVariantOptionValue {
  id: number;
  value: string;
}

export interface AdminProductItemVariant {
  sku: string;
  stockQuantity: number;
  /**
   * @description 옵션 값 객체 리스트 (상세 정보 포함)
   */
  optionValueList: AdminProductItemVariantOptionValue[];
}

/**
 * @description 상품 아이템 변형 옵션 값 입력 (ID만 허용)
 * 이전에는 객체도 허용되었으나, optionValueIdList 명명 규칙에 맞춰 ID(number)만 사용하도록 제한함.
 */
export type AdminProductItemVariantOptionValueInput = number;

export interface AdminProductItemVariantInput {
  sku: string;
  stockQuantity: number;
  /**
   * @description 옵션 값 ID 리스트
   * ID(number) 배열만 전달해야 함.
   */
  optionValueIdList: AdminProductItemVariantOptionValueInput[];
}

export interface AdminProductItemDetail extends AdminProductItemShippingSpec {
  id: AdminProductItemId;
  productId: AdminProductId;
  mainImageUrl: string;
  price: number;
  discountPrice?: number;
  shippingCost: number;
  shippingInfo: number;
  imageUrlList?: string[];
  variantList: AdminProductItemVariant[];
}

interface AdminProductItemListData {
  total: number;
  list: AdminProductItem[];
}

export interface AdminProductItemListParams {
  page?: number;
  count?: number;
  search?: string;
  sort?: AdminProductItemSort;
}

export interface CreateAdminProductItemRequest
  extends Partial<AdminProductItemShippingSpec> {
  productId: number;
  mainImageUrl: string;
  price: number;
  discountPrice?: number;
  shippingCost: number;
  shippingInfo: number;
  imageUrlList?: string[];
  variantList: AdminProductItemVariantInput[];
}

export interface UpdateAdminProductItemRequest
  extends Partial<AdminProductItemShippingSpec> {
  productId?: number;
  mainImageUrl?: string;
  price?: number;
  discountPrice?: number | null;
  shippingCost?: number;
  shippingInfo?: number;
  imageUrlList?: string[];
  /** 보내면 기존 옵션을 지우고 새로 만든다. 생략하면 그대로 둔다 */
  variantList?: AdminProductItemVariantInput[];
}

/**
 * @description 상품 정보 리스트
 */
export const getAdminProductItemList = (params?: AdminProductItemListParams) =>
  fetcher.get<ApiResponse<AdminProductItemListData>>("/admin/product/item", {
    params,
  });

/**
 * @description 상품 아이템 상세 조회
 */
export const getAdminProductItemDetail = (productItemId: AdminProductItemId) =>
  fetcher.get<ApiResponse<AdminProductItemDetail>>(
    `/admin/product/item/${productItemId}`,
  );

/**
 * @description 상품 아이템 생성
 */
export const createAdminProductItem = (
  payload: CreateAdminProductItemRequest,
) => fetcher.post("/admin/product/item", payload);

/**
 * @description 상품 아이템 수정
 */
export const updateAdminProductItem = (
  productItemId: AdminProductItemId,
  payload: UpdateAdminProductItemRequest,
) => fetcher.patch(`/admin/product/item/${productItemId}`, payload);

/**
 * @description 상품 아이템 삭제
 */
export const deleteAdminProductItem = (productItemId: AdminProductItemId) =>
  fetcher.delete(`/admin/product/item/${productItemId}`);
