import type {
  AdminLogisticsChannel,
  AdminParcelFailureReason,
  AdminParcelRegistrationStatus,
} from "@shared/services/logistics";

/** ECPay 배송 방식 5개. 순서는 화면에 보이는 순서다 */
export const LOGISTICS_CHANNELS: {
  value: AdminLogisticsChannel;
  label: string;
}[] = [
  { value: "UNIMARTC2C", label: "7-ELEVEN 매장 접수 (C2C)" },
  { value: "UNIMART", label: "7-ELEVEN 물류센터 (B2C)" },
  { value: "FAMIC2C", label: "全家 매장 접수 (C2C)" },
  { value: "FAMI", label: "全家 물류센터 (B2C)" },
  { value: "POST", label: "우체국" },
];

export const LOGISTICS_CHANNEL_LABEL = Object.fromEntries(
  LOGISTICS_CHANNELS.map((channel) => [channel.value, channel.label]),
) as Record<AdminLogisticsChannel, string>;

/** 접수할 수 없거나 접수가 실패한 이유 */
export const PARCEL_FAILURE_LABEL: Record<AdminParcelFailureReason, string> = {
  CHANNEL_DISABLED: "꺼 둔 방식",
  CHANNEL_MISMATCH: "고객이 고른 수령 방법과 다름",
  PRODUCT_RESTRICTED: "이 방식으로 못 보내는 상품",
  REMOTE_ISLAND: "외섬은 직접 발송",
  INVALID_AMOUNT: "상품 금액 범위 초과",
  MISSING_WEIGHT: "무게 없음",
  OVER_WEIGHT: "무게 초과",
  NO_PARCEL: "없는 박스",
  ALREADY_REGISTERED: "이미 접수함",
  HANDED_OVER: "이미 운송사에 넘김",
  ORDER_CLOSED: "취소·환불 진행 중",
  SENDER_REQUIRED: "발송인 정보 없음",
  INVALID_RECIPIENT: "받는 분 정보 형식 오류",
  REJECTED: "ECPay 거절",
  RESULT_UNKNOWN: "확인 중 (3분 뒤 다시 접수)",
};

export const PARCEL_REGISTRATION_STATUS_LABEL: Record<
  AdminParcelRegistrationStatus,
  string
> = {
  REQUESTED: "확인 중",
  CREATED: "접수됨",
  FAILED: "거절됨",
  CANCELED: "접수 취소",
};
