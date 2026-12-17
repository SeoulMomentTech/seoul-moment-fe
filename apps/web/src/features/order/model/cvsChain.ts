import type { CvsChain } from "@shared/services/logistics";

/** 체인 표시명. 브랜드명이라 번역하지 않는다. 예전 주문에 남아 있어 萊爾富 이름표도 둔다 */
export const CVS_CHAINS: ReadonlyArray<{ chain: CvsChain; label: string }> = [
  { chain: "UNIMART", label: "7-ELEVEN" },
  { chain: "FAMI", label: "全家" },
  { chain: "HILIFE", label: "萊爾富" },
];

/** 새로 고를 수 있는 체인. 萊爾富 는 더 이상 보내지 않는다 */
export const SELECTABLE_CVS_CHAINS = CVS_CHAINS.filter(
  ({ chain }) => chain !== "HILIFE",
);

export const getCvsChainLabel = (chain: CvsChain): string =>
  CVS_CHAINS.find((item) => item.chain === chain)?.label ?? chain;
