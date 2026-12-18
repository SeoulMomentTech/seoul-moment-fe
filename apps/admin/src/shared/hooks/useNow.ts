import { useEffect, useState } from "react";

/** 일정 간격으로 지금 시각(ms)을 다시 읽는다. 남은 시간 표시처럼 시계가 필요한 화면에 쓴다 */
export const useNow = (intervalMs: number) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
};
