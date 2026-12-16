import { type Control, Controller, useFormState } from "react-hook-form";

import { AmountInput } from "./AmountInput";
import type { EditablePolicy } from "../lib/policyPatch";

const ZONES = [
  { key: "sameZone", label: "동일 권역" },
  { key: "mainIsland", label: "본섬 타지역" },
  { key: "remoteIsland", label: "외섬" },
] as const;

interface PostFeeTableProps {
  control: Control<EditablePolicy>;
  rows: EditablePolicy["postFees"];
}

/** 우체국 요금표. 무게 구간은 고정이고 금액만 고친다 */
export function PostFeeTable({ control, rows }: PostFeeTableProps) {
  const { errors } = useFormState({ control, name: "postFees" });
  const errorMessage = rows
    .flatMap((_, index) =>
      ZONES.map(({ key }) => errors.postFees?.[index]?.[key]?.message),
    )
    .find(Boolean);

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-900" id="post-fee-title">
        우체국 요금 (박스당)
      </h3>
      <table aria-labelledby="post-fee-title" className="mt-2 w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-gray-500">
            <th className="py-1.5 pr-3 font-medium" scope="col">
              무게
            </th>
            {ZONES.map(({ key, label }) => (
              <th
                className="py-1.5 pr-3 font-medium last:pr-0"
                key={key}
                scope="col"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.maxWeightKg}>
              <th
                className="whitespace-nowrap py-1.5 pr-3 text-left font-normal text-gray-900"
                scope="row"
              >
                {row.maxWeightKg}kg 이하
              </th>
              {ZONES.map(({ key, label }) => (
                <td className="py-1.5 pr-3 last:pr-0" key={key}>
                  <Controller
                    control={control}
                    name={`postFees.${index}.${key}`}
                    render={({ field, fieldState }) => (
                      <AmountInput
                        {...field}
                        aria-label={`${row.maxWeightKg}kg 이하 ${label} 요금`}
                        hasError={fieldState.invalid}
                      />
                    )}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {errorMessage && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
