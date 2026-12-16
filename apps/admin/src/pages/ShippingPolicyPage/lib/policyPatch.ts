import type {
  AdminShippingPolicy,
  AdminShippingPostFee,
  PatchAdminShippingPolicyRequest,
} from "@shared/services/shipping";

/** 이 화면에서 고치는 값. 본섬·외섬 배송비는 여기서 건드리지 않는다 */
export type EditablePolicy = Pick<
  AdminShippingPolicy,
  | "freeShippingThreshold"
  | "internationalDiscountEnabled"
  | "boxFeeEnabled"
  | "freeShippingEnabled"
  | "postFees"
>;

const isSamePostFee = (a: AdminShippingPostFee, b?: AdminShippingPostFee) =>
  a.maxWeightKg === b?.maxWeightKg &&
  a.sameZone === b.sameZone &&
  a.mainIsland === b.mainIsland &&
  a.remoteIsland === b.remoteIsland;

/**
 * PATCH 는 보낸 키만 바꾼다. 다른 관리자가 그 사이 바꾼 값을 덮지 않도록
 * 화면에서 실제로 바뀐 키만 보낸다.
 */
export const buildPolicyPatch = (
  saved: EditablePolicy,
  values: EditablePolicy,
): PatchAdminShippingPolicyRequest => {
  const patch: PatchAdminShippingPolicyRequest = {};

  if (values.freeShippingThreshold !== saved.freeShippingThreshold) {
    patch.freeShippingThreshold = values.freeShippingThreshold;
  }
  if (
    values.internationalDiscountEnabled !== saved.internationalDiscountEnabled
  ) {
    patch.internationalDiscountEnabled = values.internationalDiscountEnabled;
  }
  if (values.boxFeeEnabled !== saved.boxFeeEnabled) {
    patch.boxFeeEnabled = values.boxFeeEnabled;
  }
  if (values.freeShippingEnabled !== saved.freeShippingEnabled) {
    patch.freeShippingEnabled = values.freeShippingEnabled;
  }
  // 한 칸만 바뀌어도 서버는 4줄을 순서대로 모두 받아야 한다
  if (
    !values.postFees.every((row, index) =>
      isSamePostFee(row, saved.postFees[index]),
    )
  ) {
    patch.postFees = values.postFees;
  }

  return patch;
};
