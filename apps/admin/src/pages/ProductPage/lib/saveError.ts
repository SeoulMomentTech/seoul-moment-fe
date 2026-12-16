import axios from "axios";

/**
 * 400 의 message 는 조합 오류면 한국어 문구, 범위·형식 오류면 객체 배열이다.
 * 문자열일 때만 그대로 보여준다.
 */
export const getSaveErrorMessage = (error: unknown, fallback: string) => {
  if (!axios.isAxiosError(error) || error.response?.status !== 400) {
    return fallback;
  }

  const message: unknown = error.response.data?.message;
  return typeof message === "string" && message ? message : fallback;
};
