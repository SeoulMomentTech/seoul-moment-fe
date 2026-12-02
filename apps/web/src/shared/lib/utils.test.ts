import { describe, expect, it } from "vitest";

import { TAIWAN_DIAL_CODE, toTaiwanPhoneNumber } from "./utils";

/** 서버로 보내는 국가번호. `+` 없이 숫자만 */
const CODE = TAIWAN_DIAL_CODE.replace(/\D/g, "");
const EXPECTED = `${CODE}912345678`;

describe("toTaiwanPhoneNumber", () => {
  it("선행 0을 제거하고 국가번호를 결합한다", () => {
    expect(toTaiwanPhoneNumber("0912345678")).toBe(EXPECTED);
  });

  it("선행 0이 없는 로컬 번호에 국가번호를 결합한다", () => {
    expect(toTaiwanPhoneNumber("912345678")).toBe(EXPECTED);
  });

  it("이미 국가번호가 포함된 번호를 중복 없이 정규화한다", () => {
    expect(toTaiwanPhoneNumber(`${CODE}912345678`)).toBe(EXPECTED);
  });

  it("+국가번호가 포함된 번호를 중복 없이 정규화한다", () => {
    expect(toTaiwanPhoneNumber(`+${CODE}912345678`)).toBe(EXPECTED);
  });

  it("+ 를 붙이지 않는다", () => {
    expect(toTaiwanPhoneNumber("0912345678")).not.toContain("+");
  });

  it("공백과 하이픈 등 비숫자 문자를 제거한다", () => {
    expect(toTaiwanPhoneNumber("0912-345-678")).toBe(EXPECTED);
    expect(toTaiwanPhoneNumber(" 09 1234 5678 ")).toBe(EXPECTED);
  });

  it("빈 문자열은 국가 번호만 반환한다", () => {
    expect(toTaiwanPhoneNumber("")).toBe(CODE);
  });
});
