import { languageMap } from "@/i18n/const";

import type { DispatchInfo, ShippingFeeBreakdown } from "./shipping";

import type { CommonRes, PublicLanguageCode } from "./";
import { api } from "./";

export interface CreateUserCartItem {
  /** 상품 변형(SKU) ID. 상품 상세 v1 응답의 variants[].id */
  productVariantId: number;
  quantity: number;
}

export interface CreateUserCartItemsReq {
  /**
   * 담을 SKU 목록. 한 개만 담을 때도 길이 1 배열로 보낸다.
   * 같은 SKU 가 두 번 들어오면 서버가 수량을 합쳐서 처리한다.
   */
  items: CreateUserCartItem[];
}

export interface CreatedUserCartItem {
  productVariantId: number;
  cartItemId: number;
  /** 합산된 뒤의 라인 수량. 이미 담겨 있던 수량이 더해진 값이다 */
  quantity: number;
}

export interface CreateUserCartItemsRes {
  /** 담긴 라인. 요청한 순서를 그대로 지킨다 */
  items: CreatedUserCartItem[];
  /** 담긴 뒤의 장바구니 라인 수. 헤더 뱃지를 바로 갱신하라고 함께 준다 */
  totalCount: number;
}

/**
 * @description 장바구니 담기 (단건 · 다건). 이미 담긴 SKU 면 라인을 늘리지 않고 수량을
 * 더한다. 하나라도 담을 수 없으면 전부 담지 않는다 — 재고가 모자라면 409 가 온다.
 */
export const createUserCartItems = (data: CreateUserCartItemsReq) =>
  api
    .post("user/cart", {
      json: data,
    })
    .json<CommonRes<CreateUserCartItemsRes>>();

export interface UserCartItem {
  cartItemId: number;
  productItemId: number;
  productVariantId: number;
  productName: string;
  /** 옵션 조합 텍스트 (예: "IVORY / M") */
  optionText: string;
  imageUrl: string;
  price: number;
  discountPrice?: number;
  quantity: number;
  /** 라인 금액 (적용가 × 수량) */
  totalPrice: number;
  stockQuantity: number;
  isSoldOut: boolean;
  /** false 인 라인은 금액 합계에서 제외된다 */
  isAvailable: boolean;
  /** 배송 구분·예상 출고일. 출고처 입력 전이면 null */
  dispatch: DispatchInfo | null;
}

export interface UserCartBrandGroup {
  brandId: number;
  brandName: string;
  brandProfileImage: string;
  items: UserCartItem[];
  /** 이 브랜드의 상품 금액 합 (구매 가능 라인만) */
  productAmount: number;
}

/**
 * 국제배송비 지원 할인. 상품 합계 구간에 따라 할인액이 정해지고 합계에서 1회 차감된다.
 * 장바구니 조회와 주문서 미리보기가 같은 필드를 내려준다.
 */
export interface UserInternationalDiscount {
  /** 국제배송비 지원 할인액(NT$). 기능이 꺼져 있으면 0 */
  internationalDiscount: number;
  /** 다음 할인 구간의 상품 합계 기준(NT$). 기능이 꺼져 있거나 마지막 구간이면 null */
  nextDiscountThreshold?: number | null;
  /** 다음 구간에서 받는 할인액(NT$). 없으면 null */
  nextDiscountAmount?: number | null;
  /** 다음 할인 구간까지 남은 금액(NT$). 다음 구간이 없으면 0 */
  amountToNextDiscount: number;
}

export interface GetUserCartRes
  extends UserInternationalDiscount,
    ShippingFeeBreakdown {
  /** 브랜드별 묶음은 표시용이다. 배송비는 브랜드와 무관하게 주문 1건당 1회다 */
  brandGroups: UserCartBrandGroup[];
  /** 상품 금액 합 (구매 가능 라인만) */
  totalProductAmount: number;
  /** 예상 배송비 합 (한국배송비 + 대만 국내 배송비). 배송지가 아직 없으므로 본섬 기준 예상값. 확정은 주문서에서 한다 */
  estimatedShippingFee: number;
  /** 외섬 배송비 (안내용) */
  remoteIslandFee: number;
  freeShippingThreshold: number;
  /**
   * 무료배송까지 남은 금액. 0이면 이미 무료배송이다. 단 freeShippingThreshold 가 0 이면
   * 무료배송이 없는 것이니 안내를 숨긴다
   */
  amountToFreeShipping: number;
  estimatedTotalAmount: number;
  totalCount: number;
}

/**
 * @description 장바구니 조회
 */
export const getUserCart = ({ languageCode }: PublicLanguageCode) =>
  api
    .get("user/cart", {
      searchParams: {
        languageCode,
      },
    })
    .json<CommonRes<GetUserCartRes>>();

export interface PostUserCartPreviewReq extends PublicLanguageCode {
  /** 체크한 장바구니 라인 ID (1~100개). 빈 배열은 400 이라 고른 것이 없으면 부르지 않는다 */
  cartItemIds: number[];
}

/**
 * @description 장바구니 금액 미리보기 (체크한 상품만). 응답은 장바구니 조회와 같은 모양이고
 * 고른 라인만 담긴다. 배송비는 본섬 기준 예상값이다. DB 를 변경하지 않는다.
 */
export const postUserCartPreview = ({
  cartItemIds,
  languageCode,
}: PostUserCartPreviewReq) =>
  api
    .post("user/cart/preview", {
      json: { cartItemIds },
      // beforeRequest 훅은 GET 의 languageCode 쿼리만 Accept-language 로 옮긴다
      headers: { "Accept-language": languageMap[languageCode] ?? "ko" },
    })
    .json<CommonRes<GetUserCartRes>>();

export interface GetUserCartCountRes {
  count: number;
}

/**
 * @description 장바구니 라인 수 조회 (헤더 뱃지용)
 */
export const getUserCartCount = () =>
  api.get("user/cart/count").json<CommonRes<GetUserCartCountRes>>();

export interface UpdateUserCartItemReq {
  cartItemId: number;
  quantity: number;
}

/**
 * @description 장바구니 수량 변경
 */
export const updateUserCartItem = ({
  cartItemId,
  quantity,
}: UpdateUserCartItemReq) =>
  api
    .patch(`user/cart/${cartItemId}`, {
      json: { quantity },
    })
    .json<CommonRes<null>>();

/**
 * @description 장바구니 라인 삭제
 */
export const deleteUserCartItem = (cartItemId: number) =>
  api.delete(`user/cart/${cartItemId}`);

/**
 * @description 장바구니 선택 삭제 / 전체 비우기. ids 를 생략하면 전체를 비운다.
 */
export const deleteUserCartItems = (ids?: number[]) =>
  api.delete("user/cart", {
    // ids 는 반복 쿼리 파라미터라 객체가 아닌 쌍 배열로 넘긴다.
    searchParams: ids?.map<Array<string | number>>((id) => ["ids", id]),
  });
