import {
  getPaymentAttemptLabel,
  isSupersededAttempt,
  PAYMENT_METHOD_LABEL,
} from "@shared/constants/payment";
import type { AdminOrderPaymentAttempt } from "@shared/services/order";
import { EMPTY_VALUE, formatDateTime } from "@shared/utils/format";

import { cn } from "@seoul-moment/ui";

const HEAD_CLASS = "py-1.5 pr-8 text-left font-medium text-gray-500";
const CELL_CLASS = "py-1.5 pr-8 align-top text-gray-600";

interface PaymentAttemptTableProps {
  /** 오래된 순. 서버가 준 순서를 그대로 쓴다 */
  attempts: AdminOrderPaymentAttempt[];
  /** 주변 화면의 시간대에 맞춘다. 기본은 이 PC 시간 */
  formatTime?(value: string | null): string;
  className?: string;
}

/** 결제 시도 이력 표. 같은 주문을 다시 결제하면 시도가 여러 건이다 */
export function PaymentAttemptTable({
  attempts,
  formatTime = formatDateTime,
  className,
}: PaymentAttemptTableProps) {
  return (
    <table aria-label="결제 시도" className={cn("text-xs", className)}>
      <thead>
        <tr className="border-b border-gray-200">
          <th className={HEAD_CLASS} scope="col">
            시각
          </th>
          <th className={HEAD_CLASS} scope="col">
            수단
          </th>
          <th className={HEAD_CLASS} scope="col">
            상태
          </th>
          <th className={HEAD_CLASS} scope="col">
            거래번호
          </th>
        </tr>
      </thead>
      <tbody>
        {attempts.map((attempt) => (
          <tr key={attempt.paymentId}>
            <td className={cn(CELL_CLASS, "whitespace-nowrap tabular-nums")}>
              {formatTime(attempt.requestedAt)}
            </td>
            <td className={cn(CELL_CLASS, "whitespace-nowrap")}>
              {PAYMENT_METHOD_LABEL[attempt.method]}
            </td>
            <td className={CELL_CLASS}>
              <span
                className={cn(
                  attempt.status === "PAID" && "font-semibold text-gray-900",
                )}
              >
                {getPaymentAttemptLabel(attempt)}
              </span>
              {attempt.failureMessage && !isSupersededAttempt(attempt) && (
                <p className="text-gray-500">{attempt.failureMessage}</p>
              )}
            </td>
            <td className={cn(CELL_CLASS, "tabular-nums")}>
              {attempt.merchantTradeNo ?? EMPTY_VALUE}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
