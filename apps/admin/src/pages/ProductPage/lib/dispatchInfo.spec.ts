import { describe, expect, it } from "vitest";

import {
  type DispatchFormValues,
  EMPTY_DISPATCH_VALUES,
  formatDispatchDays,
  formatPackageSize,
  parseNumberInput,
  toDispatchFormValues,
  toDispatchPayload,
  validateDispatchInfo,
} from "./dispatchInfo";

const filled = {
  shipFrom: "KOREA",
  dispatchMinDays: "7",
  dispatchMaxDays: "14",
  weightG: "850",
  packageLengthCm: "30",
  packageWidthCm: "25",
  packageHeightCm: "10",
  blockedChannels: [],
} satisfies DispatchFormValues;

describe("parseNumberInput", () => {
  it("숫자와 빈 값만 받고 쉼표·공백은 뺀다", () => {
    expect(parseNumberInput("weightG", "1,420 ")).toBe("1420");
    expect(parseNumberInput("weightG", "")).toBe("");
  });

  it("글자·부호·지수 표기는 받지 않는다", () => {
    ["850g", "-1", "1e3", "ㅁ"].forEach((value) =>
      expect(parseNumberInput("weightG", value)).toBeNull(),
    );
  });

  it("소수점은 포장 크기에만 한 번 쓸 수 있다", () => {
    expect(parseNumberInput("packageLengthCm", "30.")).toBe("30.");
    expect(parseNumberInput("packageLengthCm", "30.2")).toBe("30.2");
    expect(parseNumberInput("packageLengthCm", "30.2.1")).toBeNull();
    expect(parseNumberInput("weightG", "0.85")).toBeNull();
    expect(parseNumberInput("dispatchMinDays", "1.5")).toBeNull();
  });
});

describe("toDispatchPayload", () => {
  it("빈 칸은 0 이 아니라 null 로 보낸다", () => {
    expect(toDispatchPayload(EMPTY_DISPATCH_VALUES)).toEqual({
      shipFrom: null,
      dispatchMinDays: null,
      dispatchMaxDays: null,
      weightG: null,
      packageLengthCm: null,
      packageWidthCm: null,
      packageHeightCm: null,
      blockedChannels: [],
    });
  });

  it("막은 배송 방식을 그대로 보내고, 서버의 null 은 빈 목록으로 읽는다", () => {
    expect(
      toDispatchPayload({ ...filled, blockedChannels: ["UNIMARTC2C"] })
        .blockedChannels,
    ).toEqual(["UNIMARTC2C"]);
    expect(
      toDispatchFormValues({ blockedChannels: null }).blockedChannels,
    ).toEqual([]);
  });

  it("최소일 0 은 그대로 보낸다", () => {
    expect(
      toDispatchPayload({ ...filled, dispatchMinDays: "0" }).dispatchMinDays,
    ).toBe(0);
  });

  it("포장 크기의 소수는 올린다", () => {
    expect(
      toDispatchPayload({ ...filled, packageLengthCm: "30.2" }).packageLengthCm,
    ).toBe(31);
  });

  it("서버 값을 폼에 넣었다 그대로 보내면 같은 값이다", () => {
    const payload = toDispatchPayload(filled);
    expect(toDispatchPayload(toDispatchFormValues(payload))).toEqual(payload);
  });
});

describe("validateDispatchInfo", () => {
  it("모두 비었거나 모두 맞으면 오류가 없다", () => {
    expect(validateDispatchInfo(EMPTY_DISPATCH_VALUES)).toEqual({});
    expect(validateDispatchInfo(filled)).toEqual({});
  });

  it("출고일은 한쪽만 넣을 수 없다", () => {
    expect(
      validateDispatchInfo({ ...filled, dispatchMaxDays: "" }),
    ).toHaveProperty("dispatchMaxDays");
    expect(
      validateDispatchInfo({ ...filled, dispatchMinDays: "" }),
    ).toHaveProperty("dispatchMinDays");
  });

  it("최소일이 최대일보다 크면 오류다", () => {
    expect(
      validateDispatchInfo({ ...filled, dispatchMinDays: "15" }),
    ).toHaveProperty("dispatchMaxDays");
  });

  it("0 은 최소일에만 쓸 수 있다", () => {
    expect(validateDispatchInfo({ ...filled, dispatchMinDays: "0" })).toEqual(
      {},
    );
    expect(
      validateDispatchInfo({
        ...filled,
        dispatchMinDays: "0",
        dispatchMaxDays: "0",
      }),
    ).toHaveProperty("dispatchMaxDays");
    expect(validateDispatchInfo({ ...filled, weightG: "0" })).toHaveProperty(
      "weightG",
    );
    expect(
      validateDispatchInfo({ ...filled, packageHeightCm: "0" }),
    ).toHaveProperty("packageHeightCm");
  });

  it("무게의 소수와 숫자가 아닌 값은 오류다", () => {
    expect(validateDispatchInfo({ ...filled, weightG: "0.85" })).toHaveProperty(
      "weightG",
    );
    expect(validateDispatchInfo({ ...filled, weightG: "1e3" })).toHaveProperty(
      "weightG",
    );
  });

  it("포장 크기는 빈 변에만 오류를 붙인다", () => {
    expect(
      Object.keys(validateDispatchInfo({ ...filled, packageWidthCm: " " })),
    ).toEqual(["packageWidthCm"]);
  });
});

describe("목록 표시", () => {
  it("출고일은 범위로, 같으면 하루로 적는다", () => {
    expect(
      formatDispatchDays({ dispatchMinDays: 0, dispatchMaxDays: 14 }),
    ).toBe("0~14일");
    expect(formatDispatchDays({ dispatchMinDays: 3, dispatchMaxDays: 3 })).toBe(
      "3일",
    );
    expect(
      formatDispatchDays({ dispatchMinDays: null, dispatchMaxDays: null }),
    ).toBeNull();
  });

  it("포장 크기는 세 변이 모두 있을 때만 적는다", () => {
    expect(
      formatPackageSize({
        packageLengthCm: 28,
        packageWidthCm: 22,
        packageHeightCm: 4,
      }),
    ).toBe("28×22×4cm");
    expect(
      formatPackageSize({
        packageLengthCm: 28,
        packageWidthCm: null,
        packageHeightCm: 4,
      }),
    ).toBeNull();
  });
});
