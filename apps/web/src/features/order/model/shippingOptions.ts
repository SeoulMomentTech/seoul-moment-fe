import type { ShippingUnavailableReason } from "@shared/services/shipping";
import type {
  UserOrderCvsChain,
  UserOrderShippingOptionQuote,
  UserOrderShippingType,
} from "@shared/services/userOrder";

type Options = ReadonlyArray<UserOrderShippingOptionQuote>;

/**
 * 이 방법을 아예 고를 수 없는지. UNSUPPORTED_STORE 는 고른 매장만 안 되는 것이라 막지 않는다 —
 * 막으면 다른 매장을 고르러 갈 길이 없어진다.
 */
const isBlocked = (option: UserOrderShippingOptionQuote): boolean =>
  !option.isAvailable && option.unavailableReason !== "UNSUPPORTED_STORE";

/** 고를 수 없는 탭. 편의점은 두 체인이 모두 막혔을 때만 막는다 */
export const isShippingMethodBlocked = (
  options: Options,
  method: UserOrderShippingType,
): boolean => {
  const candidates = options.filter((option) => option.shippingType === method);

  return candidates.length > 0 && candidates.every(isBlocked);
};

export const isCvsChainBlocked = (
  options: Options,
  chain: UserOrderCvsChain,
): boolean =>
  options.some((option) => option.cvsChain === chain && isBlocked(option));

/** 고른 방법의 박스 수. 편의점은 매장을 골라야 체인이 정해지므로 그 전에는 `null` */
export const getSelectedBoxCount = (
  options: Options,
  method: UserOrderShippingType,
  storeChain: UserOrderCvsChain | undefined,
): number | null => {
  const selected = options.find((option) =>
    method === "HOME"
      ? option.shippingType === "HOME"
      : option.shippingType === "CVS" && option.cvsChain === storeChain,
  );

  return selected?.boxCount || null;
};

/** 모든 방법이 같은 이유로 막혔으면 그 이유. 줄마다 같은 문구를 되풀이하지 않으려고 쓴다 */
export const getCommonUnavailableReason = (
  options: Options,
): ShippingUnavailableReason | null => {
  const reason = options[0]?.unavailableReason ?? null;

  return options.every((option) => option.unavailableReason === reason)
    ? reason
    : null;
};
