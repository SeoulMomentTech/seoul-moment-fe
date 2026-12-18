import type {
  AdminLogisticsChannel,
  AdminParcelChannel,
  AdminParcelLogistics,
} from "@shared/services/logistics";

/** ECPay 접수 한 번에 보낼 수 있는 박스 수 */
export const REGISTER_CHUNK_SIZE = 20;

/** 운송장 출력 한 번에 보낼 수 있는 박스 수 */
export const PRINT_MAX = 100;

export const chunk = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );

export const getAvailableChannels = (parcel: AdminParcelLogistics) =>
  parcel.channels.filter((channel) => channel.isAvailable);

/** 접수할 수 있는 박스인지. 발송 금지이거나 쓸 수 있는 방식이 없으면 고를 수 없다 */
export const canRegister = (parcel: AdminParcelLogistics) =>
  !parcel.isShippingBlocked && getAvailableChannels(parcel).length > 0;

/** 고른 방식이 없으면 쓸 수 있는 첫 방식을 쓴다 */
export const resolveChannel = (
  parcel: AdminParcelLogistics,
  picked?: AdminLogisticsChannel,
): AdminParcelChannel | undefined => {
  const available = getAvailableChannels(parcel);
  return (
    available.find((channel) => channel.channel === picked) ?? available[0]
  );
};

/** 출력할 수 있는 박스. 접수(CREATED)됐고 발송 금지가 아니어야 한다 */
export const canPrint = (parcel: AdminParcelLogistics) =>
  !parcel.isShippingBlocked && parcel.registration?.status === "CREATED";

/** 운송사에 넘기기 전 접수 기록이 있으면 취소할 수 있다 (결과 확인 전은 서버가 409) */
export const canCancelRegistration = (parcel: AdminParcelLogistics) =>
  parcel.registration?.status === "CREATED";
