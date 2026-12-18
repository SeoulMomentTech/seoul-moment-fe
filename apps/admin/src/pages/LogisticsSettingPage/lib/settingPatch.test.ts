import { describe, expect, it } from "vitest";

import {
  buildSettingPatch,
  type EditableLogisticsSetting,
  getNewlyClosedBrands,
} from "./settingPatch";

const saved: EditableLogisticsSetting = {
  channels: [
    { channel: "UNIMARTC2C", enabled: true, limit: 4000 },
    { channel: "UNIMART", enabled: false, limit: null },
    { channel: "FAMIC2C", enabled: true, limit: 5000 },
    { channel: "FAMI", enabled: false, limit: null },
    { channel: "POST", enabled: false, limit: null },
  ],
  senderName: "王小明",
  senderCellphone: "0912345678",
  senderCompanyName: "",
  senderZipCode: "",
  senderAddress: "",
};

const withChannel = (
  channel: string,
  change: Partial<EditableLogisticsSetting["channels"][number]>,
): EditableLogisticsSetting => ({
  ...saved,
  channels: saved.channels.map((row) =>
    row.channel === channel ? { ...row, ...change } : row,
  ),
});

describe("buildSettingPatch", () => {
  it("바뀐 것이 없으면 빈 객체다", () => {
    expect(buildSettingPatch(saved, saved)).toEqual({});
  });

  it("한도 하나만 고쳐도 나머지 한도까지 통째로 보낸다", () => {
    expect(
      buildSettingPatch(saved, withChannel("FAMIC2C", { limit: 6000 })),
    ).toEqual({ compensationLimits: { UNIMARTC2C: 4000, FAMIC2C: 6000 } });
  });

  it("방식을 켜면 켜진 방식 전체를 보낸다", () => {
    expect(
      buildSettingPatch(saved, withChannel("POST", { enabled: true })),
    ).toEqual({ enabledChannels: ["UNIMARTC2C", "FAMIC2C", "POST"] });
  });

  it("한도를 비우면 그 방식을 빼고 보낸다", () => {
    expect(
      buildSettingPatch(saved, withChannel("UNIMARTC2C", { limit: null })),
    ).toEqual({ compensationLimits: { FAMIC2C: 5000 } });
  });

  it("바뀐 발송인만 보내고 비운 칸은 보내지 않는다", () => {
    expect(
      buildSettingPatch(saved, {
        ...saved,
        senderName: "李佳蓉",
        senderCellphone: "",
        senderZipCode: " 106 ",
      }),
    ).toEqual({ senderName: "李佳蓉", senderZipCode: "106" });
  });
});

describe("getNewlyClosedBrands", () => {
  it("브랜드의 방식이 모두 꺼질 때만 알려준다", () => {
    expect(
      getNewlyClosedBrands(
        saved,
        withChannel("UNIMARTC2C", { enabled: false }),
      ),
    ).toEqual(["7-ELEVEN"]);
  });

  it("다른 방식이 남아 있으면 알리지 않는다", () => {
    const next = withChannel("UNIMART", { enabled: true });
    expect(
      getNewlyClosedBrands(saved, {
        ...next,
        channels: next.channels.map((row) =>
          row.channel === "UNIMARTC2C" ? { ...row, enabled: false } : row,
        ),
      }),
    ).toEqual([]);
  });

  it("원래 꺼져 있던 브랜드는 알리지 않는다", () => {
    const closed = withChannel("FAMIC2C", { enabled: false });
    expect(getNewlyClosedBrands(closed, closed)).toEqual([]);
  });
});
