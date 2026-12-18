import type {
  AdminLogisticsChannel,
  AdminLogisticsCompensationLimits,
  GetAdminLogisticsSettingResponse,
  PatchAdminLogisticsSettingRequest,
} from "@shared/services/logistics";

/** 폼 값. 한도가 비어 있으면 null(미설정)이다 */
export interface EditableLogisticsSetting {
  channels: Array<{
    channel: AdminLogisticsChannel;
    enabled: boolean;
    limit: number | null;
  }>;
  senderName: string;
  senderCellphone: string;
  senderCompanyName: string;
  senderZipCode: string;
  senderAddress: string;
}

const SENDER_KEYS = [
  "senderName",
  "senderCellphone",
  "senderCompanyName",
  "senderZipCode",
  "senderAddress",
] as const;

export const toEditableSetting = (
  setting: GetAdminLogisticsSettingResponse,
  channels: AdminLogisticsChannel[],
): EditableLogisticsSetting => ({
  channels: channels.map((channel) => ({
    channel,
    enabled: setting.enabledChannels.includes(channel),
    limit: setting.compensationLimits[channel] ?? null,
  })),
  senderName: setting.senderName ?? "",
  senderCellphone: setting.senderCellphone ?? "",
  senderCompanyName: setting.senderCompanyName ?? "",
  senderZipCode: setting.senderZipCode ?? "",
  senderAddress: setting.senderAddress ?? "",
});

const toEnabledChannels = ({ channels }: EditableLogisticsSetting) =>
  channels.filter(({ enabled }) => enabled).map(({ channel }) => channel);

const toLimits = ({
  channels,
}: EditableLogisticsSetting): AdminLogisticsCompensationLimits =>
  Object.fromEntries(
    channels
      .filter(({ limit }) => limit !== null)
      .map(({ channel, limit }) => [channel, limit]),
  );

/**
 * 바뀐 키만 보낸다. 단 enabledChannels 와 compensationLimits 는 서버가 통째로 바꾸므로
 * 한 줄만 고쳐도 전체 값을 보낸다 (안 보낸 방식의 한도는 사라진다).
 * 발송인은 지우는 API 가 없어 비운 칸은 보내지 않는다.
 */
export const buildSettingPatch = (
  saved: EditableLogisticsSetting,
  values: EditableLogisticsSetting,
): PatchAdminLogisticsSettingRequest => {
  const patch: PatchAdminLogisticsSettingRequest = {};

  const enabled = toEnabledChannels(values);
  if (enabled.join() !== toEnabledChannels(saved).join()) {
    patch.enabledChannels = enabled;
  }

  const limits = toLimits(values);
  if (JSON.stringify(limits) !== JSON.stringify(toLimits(saved))) {
    patch.compensationLimits = limits;
  }

  for (const key of SENDER_KEYS) {
    const value = values[key].trim();
    if (value && value !== saved[key]) patch[key] = value;
  }

  return patch;
};

/** 편의점 브랜드별 방식. 둘 다 꺼지면 고객이 그 편의점을 고를 수 없다 */
const CVS_BRANDS: Array<{ label: string; channels: AdminLogisticsChannel[] }> =
  [
    { label: "7-ELEVEN", channels: ["UNIMARTC2C", "UNIMART"] },
    { label: "全家", channels: ["FAMIC2C", "FAMI"] },
  ];

/** 이번 저장으로 방식이 모두 꺼지는 편의점 브랜드. 저장 전에 확인받는다 */
export const getNewlyClosedBrands = (
  saved: EditableLogisticsSetting,
  values: EditableLogisticsSetting,
) => {
  const before = toEnabledChannels(saved);
  const after = toEnabledChannels(values);

  return CVS_BRANDS.filter(
    ({ channels }) =>
      channels.some((channel) => before.includes(channel)) &&
      !channels.some((channel) => after.includes(channel)),
  ).map(({ label }) => label);
};
