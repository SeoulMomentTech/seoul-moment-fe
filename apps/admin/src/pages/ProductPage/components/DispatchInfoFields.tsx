import { useId } from "react";

import {
  CompactInput,
  CompactSelectTrigger,
} from "@shared/components/compact-form";
import { LOGISTICS_CHANNELS } from "@shared/constants/logistics";
import type { AdminProductItemShipFrom } from "@shared/services/products";

import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@seoul-moment/ui";

import {
  type DispatchFormErrors,
  type DispatchFormValues,
  type DispatchNumberField,
  parseNumberInput,
} from "../lib/dispatchInfo";

/** Radix Select 는 빈 문자열을 값으로 못 쓴다 */
const NOT_SET = "NOT_SET";

const SHIP_FROM_OPTIONS: { value: AdminProductItemShipFrom; label: string }[] =
  [
    { value: "KOREA", label: "한국 (해외배송)" },
    { value: "TAIWAN_WAREHOUSE", label: "대만 창고 (대만배송)" },
    { value: "TAIWAN_PARTNER", label: "대만 파트너 (대만배송)" },
  ];

type NumberField = DispatchNumberField;

const DAY_FIELDS: { key: NumberField; label: string }[] = [
  { key: "dispatchMinDays", label: "최소" },
  { key: "dispatchMaxDays", label: "최대" },
];

const SIZE_FIELDS: { key: NumberField; label: string }[] = [
  { key: "packageLengthCm", label: "가로" },
  { key: "packageWidthCm", label: "세로" },
  { key: "packageHeightCm", label: "높이" },
];

interface DispatchInfoFieldsProps {
  values: DispatchFormValues;
  errors: DispatchFormErrors;
  disabled: boolean;
  onChange<K extends keyof DispatchFormValues>(
    field: K,
    value: DispatchFormValues[K],
  ): void;
}

/** 출고 정보 7개 입력칸과 보낼 수 없는 배송 방식. 상품 등록·수정과 목록의 빠른 입력 창이 함께 쓴다 */
export function DispatchInfoFields({
  values,
  errors,
  disabled,
  onChange,
}: DispatchInfoFieldsProps) {
  const id = useId();

  const renderNumberInput = (key: NumberField, label: string) => (
    <CompactInput
      aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
      aria-invalid={Boolean(errors[key])}
      aria-label={label}
      autoComplete="off"
      disabled={disabled}
      id={`${id}-${key}`}
      // type="number" 는 잘못 친 값을 빈 문자열로 넘겨 null 로 저장될 수 있다
      inputMode="decimal"
      key={key}
      onChange={(event) => {
        const next = parseNumberInput(key, event.target.value);
        if (next !== null) onChange(key, next);
      }}
      placeholder={label}
      value={values[key]}
    />
  );

  const renderErrors = (keys: NumberField[]) => {
    // 같은 문구가 여러 칸에 붙으면 한 번만 적는다
    const shown = keys.filter(
      (key, index) =>
        errors[key] &&
        keys.findIndex((other) => errors[other] === errors[key]) === index,
    );
    return shown.map((key) => (
      <p className="text-xs text-red-500" id={`${id}-${key}-error`} key={key}>
        {errors[key]}
      </p>
    ));
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor={`${id}-shipFrom`}>출고처</Label>
        <Select
          disabled={disabled}
          onValueChange={(value) => {
            // 폼 안의 Radix Select 는 값이 코드로 채워질 때 "" 로 한 번 더 부른다.
            // 그대로 받으면 저장된 출고처가 지워진다
            if (value === "") return;
            onChange(
              "shipFrom",
              value === NOT_SET ? "" : (value as AdminProductItemShipFrom),
            );
          }}
          value={values.shipFrom || NOT_SET}
        >
          <CompactSelectTrigger className="w-full" id={`${id}-shipFrom`}>
            <SelectValue />
          </CompactSelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value={NOT_SET}>미입력</SelectItem>
            {SHIP_FROM_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-gray-500">제조국과 별개입니다.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${id}-weightG`}>포장 포함 무게 (g)</Label>
        {renderNumberInput("weightG", "무게")}
        {renderErrors(["weightG"])}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">
          예상 출고일 (최소 ~ 최대, 달력일)
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {DAY_FIELDS.map(({ key, label }) => renderNumberInput(key, label))}
        </div>
        {renderErrors(DAY_FIELDS.map(({ key }) => key))}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">
          포장 크기 (가로 × 세로 × 높이, cm)
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {SIZE_FIELDS.map(({ key, label }) => renderNumberInput(key, label))}
        </div>
        {renderErrors(SIZE_FIELDS.map(({ key }) => key))}
        <p className="text-xs text-gray-500">소수는 올려서 저장합니다.</p>
      </fieldset>

      <fieldset className="col-span-2 space-y-2">
        <legend className="text-sm font-medium">보낼 수 없는 배송 방식</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {LOGISTICS_CHANNELS.map(({ value, label }) => (
            <label
              className="flex items-center gap-2 text-sm"
              htmlFor={`${id}-blocked-${value}`}
              key={value}
            >
              <input
                checked={values.blockedChannels.includes(value)}
                className="size-4 accent-gray-900"
                disabled={disabled}
                id={`${id}-blocked-${value}`}
                onChange={(event) =>
                  onChange(
                    "blockedChannels",
                    event.target.checked
                      ? [...values.blockedChannels, value]
                      : values.blockedChannels.filter(
                          (channel) => channel !== value,
                        ),
                  )
                }
                type="checkbox"
              />
              {label}
            </label>
          ))}
        </div>
        <p className="text-xs text-gray-500">
          고르지 않으면 모든 방식으로 보낼 수 있습니다. 켜 둔 방식이 모두 막힌
          편의점은 고객이 고를 수 없고 배송 접수도 되지 않습니다.
        </p>
      </fieldset>

      <p className="col-span-2 text-xs text-gray-500">
        비워 두어도 저장됩니다. 다만 박스 단위 새 요금을 켜면 출고처 · 무게 ·
        크기가 빈 상품은 주문할 수 없습니다.
      </p>
    </div>
  );
}
