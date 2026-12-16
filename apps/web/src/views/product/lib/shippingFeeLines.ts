import type { useTranslations } from "next-intl";

import { toNTCurrency } from "@shared/lib/utils";
import type { GetShippingPolicyRes } from "@shared/services/shipping";

interface ShippingFeeLinesParams {
  policy: GetShippingPolicyRes;
  /** 한국에서 출고하는 상품인지. 원산지가 아니라 dispatch.isOverseas 로 판단한다 */
  isOverseas: boolean;
  t: ReturnType<typeof useTranslations>;
}

export interface ShippingFeeLine {
  /** 배송 구간 이름. 구간을 나누지 않는 줄은 없다 */
  label?: string;
  text: string;
}

const getFreeShippingText = ({ policy, t }: ShippingFeeLinesParams) =>
  policy.freeShippingThreshold > 0
    ? t("free_shipping_over", {
        amount: toNTCurrency(policy.freeShippingThreshold),
      })
    : null;

/**
 * 새 요금은 박스 수·무게로 정해져 상품 하나로는 확정할 수 없다. 구간마다 최저 금액에 "부터"를 붙인다.
 * 편의점은 외섬도 같은 요금이라 외섬 금액은 적지 않는다.
 */
const getBoxFeeLines = (params: ShippingFeeLinesParams): ShippingFeeLine[] => {
  const { policy, isOverseas, t } = params;
  const from = (fee: number) => t("amount_from", { amount: toNTCurrency(fee) });
  const freeShippingText = getFreeShippingText(params);

  return [
    ...(isOverseas
      ? [
          {
            label: t("shipping_route_korea_taiwan"),
            text: from(policy.koreaBaseFee),
          },
        ]
      : []),
    {
      label: t("shipping_route_within_taiwan"),
      text: from(Math.min(policy.baseFee, policy.cvsBoxFee)),
    },
    ...(freeShippingText ? [{ text: freeShippingText }] : []),
  ];
};

/** 외섬 프로모션 중이면 외섬도 baseFee 라 괄호 안내를 붙이지 않는다. */
const getFlatFeeLines = (params: ShippingFeeLinesParams): ShippingFeeLine[] => {
  const { policy, t } = params;
  const feeText = policy.remoteIslandPromotion
    ? toNTCurrency(policy.baseFee)
    : `${toNTCurrency(policy.baseFee)} (${t("remote_island")} ${toNTCurrency(policy.remoteIslandFee)})`;

  return [
    {
      text: [feeText, getFreeShippingText(params)].filter(Boolean).join(" / "),
    },
  ];
};

/**
 * 상품 상세의 배송비 안내.
 * 배송비는 상품이 아니라 배송지로 정해져서 상세 응답에 없다. 요율표로 안내만 한다.
 */
export const getShippingFeeLines = (params: ShippingFeeLinesParams) =>
  params.policy.isBoxFeeEnabled
    ? getBoxFeeLines(params)
    : getFlatFeeLines(params);
