import type { ComponentProps } from "react";

import { cn } from "@seoul-moment/ui";

import { formatAmountInput, parseAmountInput } from "../lib/amountInput";

interface AmountInputProps
  extends Omit<ComponentProps<"input">, "value" | "onChange"> {
  /** 비어 있으면 NaN. 검증("금액을 입력해주세요")에 걸리게 한다 */
  value: number;
  hasError: boolean;
  onChange(value: number): void;
}

/** NT$ 금액 입력칸. 쉼표를 찍어 보여주려고 type="number" 대신 text + numeric 키패드를 쓴다 */
export function AmountInput({
  value,
  hasError,
  onChange,
  className,
  ...props
}: AmountInputProps) {
  return (
    <div
      className={cn(
        "duration-normal flex h-9 items-center rounded-md border bg-white transition-colors focus-within:ring-2",
        hasError
          ? "border-red-500 focus-within:ring-red-100"
          : "border-gray-300 focus-within:border-gray-900 focus-within:ring-gray-100",
        className,
      )}
    >
      <span className="pl-3 text-sm text-gray-500">NT$</span>
      <input
        {...props}
        aria-invalid={hasError}
        autoComplete="off"
        className="h-full w-0 min-w-0 flex-1 bg-transparent px-2 text-right text-sm tabular-nums outline-none"
        inputMode="numeric"
        onChange={(event) =>
          onChange(parseAmountInput(event.target.value) ?? NaN)
        }
        value={formatAmountInput(Number.isNaN(value) ? null : value)}
      />
    </div>
  );
}
