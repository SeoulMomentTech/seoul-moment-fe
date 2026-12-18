import type { AdminLogisticsChannel } from "@shared/services/logistics";
import type {
  AdminProductItemShipFrom,
  AdminProductItemShippingSpec,
} from "@shared/services/products";

/** 입력칸 값. 비었으면 빈 문자열이고 서버에는 null 로 보낸다 */
export interface DispatchFormValues {
  shipFrom: AdminProductItemShipFrom | "";
  dispatchMinDays: string;
  dispatchMaxDays: string;
  weightG: string;
  packageLengthCm: string;
  packageWidthCm: string;
  packageHeightCm: string;
  /** 이 상품을 보낼 수 없는 배송 방식. 비어 있으면 모든 방식으로 보낼 수 있다 */
  blockedChannels: AdminLogisticsChannel[];
}

export type DispatchFormErrors = Partial<
  Record<Exclude<keyof DispatchFormValues, "blockedChannels">, string>
>;

export const EMPTY_DISPATCH_VALUES: DispatchFormValues = {
  shipFrom: "",
  dispatchMinDays: "",
  dispatchMaxDays: "",
  weightG: "",
  packageLengthCm: "",
  packageWidthCm: "",
  packageHeightCm: "",
  blockedChannels: [],
};

export const SHIP_FROM_LABEL: Record<AdminProductItemShipFrom, string> = {
  KOREA: "한국",
  TAIWAN_WAREHOUSE: "대만 창고",
  TAIWAN_PARTNER: "대만 파트너",
};

/** 숫자를 입력하는 칸 */
export type DispatchNumberField = Exclude<
  keyof DispatchFormValues,
  "shipFrom" | "blockedChannels"
>;

export const PACKAGE_SIZE_KEYS = [
  "packageLengthCm",
  "packageWidthCm",
  "packageHeightCm",
] as const;

/**
 * 숫자 칸에 넣어도 되는 값이면 쉼표·공백을 뺀 값을, 아니면 null 을 준다.
 * 글자만 골라 지우면 붙여넣은 "0.85" 가 "085" 로 바뀌므로 통째로 받지 않는다.
 * 소수점은 올림해서 저장하는 포장 크기에만 허용한다
 */
export const parseNumberInput = (field: DispatchNumberField, value: string) => {
  const next = value.replace(/[,\s]/g, "");
  const isSize = PACKAGE_SIZE_KEYS.some((key) => key === field);
  return (isSize ? /^(\d+\.?\d*)?$/ : /^\d*$/).test(next) ? next : null;
};

const toInput = (value?: number | null) =>
  value === null || value === undefined ? "" : String(value);

export const toDispatchFormValues = (
  spec: Partial<AdminProductItemShippingSpec>,
): DispatchFormValues => ({
  shipFrom: spec.shipFrom ?? "",
  dispatchMinDays: toInput(spec.dispatchMinDays),
  dispatchMaxDays: toInput(spec.dispatchMaxDays),
  weightG: toInput(spec.weightG),
  packageLengthCm: toInput(spec.packageLengthCm),
  packageWidthCm: toInput(spec.packageWidthCm),
  packageHeightCm: toInput(spec.packageHeightCm),
  blockedChannels: spec.blockedChannels ?? [],
});

/** Number("") 는 0 이라 빈 칸을 먼저 거른다. 최소일은 0 도 유효해 조용히 저장된다 */
const toNullableNumber = (value: string) =>
  value.trim() === "" ? null : Number(value);

/** 포장 크기는 소수를 올림한다 (30.2 → 31) */
const toPackageSize = (value: string) => {
  const size = toNullableNumber(value);
  return size === null ? null : Math.ceil(size);
};

/** 검증을 통과한 값만 넘긴다 */
export const toDispatchPayload = (
  values: DispatchFormValues,
): AdminProductItemShippingSpec => ({
  shipFrom: values.shipFrom || null,
  dispatchMinDays: toNullableNumber(values.dispatchMinDays),
  dispatchMaxDays: toNullableNumber(values.dispatchMaxDays),
  weightG: toNullableNumber(values.weightG),
  packageLengthCm: toPackageSize(values.packageLengthCm),
  packageWidthCm: toPackageSize(values.packageWidthCm),
  packageHeightCm: toPackageSize(values.packageHeightCm),
  // [] 를 보내면 막아 둔 방식을 모두 푼다
  blockedChannels: values.blockedChannels,
});

const isBlank = (value: string) => value.trim() === "";

const isIntegerInRange = (value: string, min: number, max: number) =>
  /^\d+$/.test(value.trim()) && Number(value) >= min && Number(value) <= max;

const isPackageSize = (value: string) =>
  /^\d+(\.\d*)?$/.test(value.trim()) &&
  Number(value) > 0 &&
  Number(value) <= 1000;

/** 모두 비워도 되지만, 출고일은 둘 다·포장 크기는 세 변을 함께 넣어야 한다 */
export const validateDispatchInfo = (
  values: DispatchFormValues,
): DispatchFormErrors => {
  const errors: DispatchFormErrors = {};
  const { dispatchMinDays: minDays, dispatchMaxDays: maxDays } = values;

  if (!isBlank(minDays) || !isBlank(maxDays)) {
    if (isBlank(minDays)) {
      errors.dispatchMinDays = "최소일과 최대일을 함께 입력해주세요.";
    } else if (!isIntegerInRange(minDays, 0, 365)) {
      errors.dispatchMinDays = "최소일은 0~365 사이 정수로 입력해주세요.";
    }

    if (isBlank(maxDays)) {
      errors.dispatchMaxDays = "최소일과 최대일을 함께 입력해주세요.";
    } else if (!isIntegerInRange(maxDays, 1, 365)) {
      errors.dispatchMaxDays = "최대일은 1~365 사이 정수로 입력해주세요.";
    }

    if (
      !errors.dispatchMinDays &&
      !errors.dispatchMaxDays &&
      Number(minDays) > Number(maxDays)
    ) {
      errors.dispatchMaxDays = "최대일은 최소일보다 작을 수 없습니다.";
    }
  }

  if (
    !isBlank(values.weightG) &&
    !isIntegerInRange(values.weightG, 1, 1_000_000)
  ) {
    errors.weightG = "무게는 g 단위 1~1,000,000 사이 정수로 입력해주세요.";
  }

  if (PACKAGE_SIZE_KEYS.some((key) => !isBlank(values[key]))) {
    PACKAGE_SIZE_KEYS.forEach((key) => {
      if (isBlank(values[key])) {
        errors[key] = "포장 크기는 세 변을 모두 입력해주세요.";
      } else if (!isPackageSize(values[key])) {
        errors[key] = "포장 크기는 1~1,000cm 사이로 입력해주세요.";
      }
    });
  }

  return errors;
};

/** 화면 순서대로 첫 오류 문구를 찾는다 */
export const getFirstDispatchError = (errors: DispatchFormErrors) =>
  (Object.keys(EMPTY_DISPATCH_VALUES) as (keyof DispatchFormErrors)[])
    .map((key) => errors[key])
    .find(Boolean);

type DispatchDays = Pick<
  AdminProductItemShippingSpec,
  "dispatchMinDays" | "dispatchMaxDays"
>;

/** 7~14일. 최소·최대가 같으면 3일. 입력 전이면 null */
export const formatDispatchDays = ({
  dispatchMinDays: min,
  dispatchMaxDays: max,
}: DispatchDays) => {
  if (typeof min !== "number" || typeof max !== "number") return null;
  return min === max ? `${max}일` : `${min}~${max}일`;
};

/** 28×22×4cm. 입력 전이면 null */
export const formatPackageSize = (
  spec: Pick<AdminProductItemShippingSpec, (typeof PACKAGE_SIZE_KEYS)[number]>,
) => {
  const sizes = PACKAGE_SIZE_KEYS.map((key) => spec[key]);
  return sizes.every((size) => typeof size === "number")
    ? `${sizes.join("×")}cm`
    : null;
};
