import type {
  AdminOrderPaymentAttempt,
  AdminOrderPaymentMethod,
  AdminOrderPaymentStatus,
} from "@shared/services/order";

export const PAYMENT_METHOD_LABEL: Record<AdminOrderPaymentMethod, string> = {
  LINE_PAY: "LINE Pay",
  ECPAY: "ECPay",
};

const PAYMENT_STATUS_LABEL: Record<AdminOrderPaymentStatus, string> = {
  READY: "결제 준비",
  REQUESTED: "결제 중",
  WAITING_DEPOSIT: "입금 대기",
  PAID: "결제 완료",
  FAILED: "결제 실패",
  CANCELED: "결제 취소",
  EXPIRED: "기한 만료",
};

/** 실패가 아니라 고객이 다시 결제를 눌러 밀려난 시도의 failureCode */
const SUPERSEDED = "SUPERSEDED";

export const isSupersededAttempt = ({
  failureCode,
}: Pick<AdminOrderPaymentAttempt, "failureCode">) => failureCode === SUPERSEDED;

/** 밀려난 시도는 status 가 CANCELED 로 오지만 취소로 읽히지 않게 따로 적는다 */
export const getPaymentAttemptLabel = (
  attempt: Pick<AdminOrderPaymentAttempt, "status" | "failureCode">,
) =>
  isSupersededAttempt(attempt)
    ? "다시 결제함"
    : PAYMENT_STATUS_LABEL[attempt.status];

/**
 * 주문을 대표하는 거래번호. 결제된 시도를 먼저 보고, 없으면 가장 최근 시도를 쓴다.
 * attempts 는 오래된 순이어야 한다
 */
export const getMainTradeNo = (
  attempts: Pick<AdminOrderPaymentAttempt, "status" | "merchantTradeNo">[],
) =>
  (attempts.find(({ status }) => status === "PAID") ?? attempts.at(-1))
    ?.merchantTradeNo ?? null;
