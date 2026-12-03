import { describe, expect, it } from "vitest";
import { BANK, MAX_NAME_LENGTH } from "./bank";
import { LIVE_LISTS, listFor } from "./daily-service";
import { LAUNCH_DATE, bankIndex, dayOrder, listNumber } from "./day";
import { formatValue } from "./format";
import { shareText } from "./share";

describe("the bank", () => {
  it("has three weeks of lists", () => {
    expect(BANK.length).toBeGreaterThanOrEqual(21);
  });

  it("has unique list ids", () => {
    expect(new Set(BANK.map((l) => l.id)).size).toBe(BANK.length);
  });

  it.each(BANK.map((l) => [l.id, l] as const))("%s is a fair list", (_id, list) => {
    expect(list.items).toHaveLength(10);
    // No ties: every value different, so there is exactly one true order.
    expect(new Set(list.items.map((i) => i.value)).size).toBe(10);
    expect(new Set(list.items.map((i) => i.name)).size).toBe(10);
    expect(new Set(list.items.map((i) => i.id)).size).toBe(10);
    for (const item of list.items) {
      expect(item.name.length).toBeLessThanOrEqual(MAX_NAME_LENGTH);
      expect(Number.isFinite(item.value)).toBe(true);
      expect(item.id).toMatch(/^[a-z0-9-]+$/);
    }
    expect(list.title).not.toBe("");
    expect(list.orderBy).not.toBe("");
    expect(list.low).not.toBe(list.high);
    expect(list.source).not.toBe("");
    expect(list.format).toMatch(/^(year|number|millions|mass|unit:.+)$/);
  });
});

describe("the day", () => {
  it("starts at list 1 on launch day", () => {
    expect(listNumber(LAUNCH_DATE)).toBe(1);
    expect(listFor(LAUNCH_DATE).id).toBe(BANK[0].id);
  });

  it("only serves the live lists", () => {
    const live = new Set(BANK.slice(0, LIVE_LISTS).map((l) => l.id));
    for (let d = 0; d < 30; d++) {
      const date = new Date(Date.parse(`${LAUNCH_DATE}T00:00:00Z`) + d * 86_400_000).toISOString().slice(0, 10);
      expect(live.has(listFor(date).id)).toBe(true);
    }
  });

  it("moves on a list a day and wraps round", () => {
    expect(bankIndex("2026-12-04", BANK.length)).toBe(1);
    expect(bankIndex(LAUNCH_DATE, 21)).toBe(0);
    expect(bankIndex("2026-12-24", 21)).toBe(0);
    expect(bankIndex("2026-12-02", 21)).toBe(20);
  });

  it("shuffles the same way for the same date", () => {
    const a = listFor("2026-12-01").items.map((i) => i.id);
    const b = listFor("2026-12-01").items.map((i) => i.id);
    expect(a).toEqual(b);
  });

  it("shuffles differently on different dates", () => {
    const items = BANK[0].items;
    const one = dayOrder(items, "2026-11-27", BANK[0].id).map((i) => i.id);
    const two = dayOrder(items, "2026-12-18", BANK[0].id).map((i) => i.id);
    expect(one).not.toEqual(two);
    expect([...one].sort()).toEqual([...two].sort());
  });
});

describe("formatValue", () => {
  it.each([
    [1889, "year", "1889"],
    [1440, "number", "1,440"],
    [84.5, "millions", "84.5m"],
    [0.4, "millions", "0.4m"],
    [0.0001, "mass", "0.1 g"],
    [0.02, "mass", "20 g"],
    [4.5, "mass", "4.5 kg"],
    [1200, "mass", "1.2 t"],
    [150000, "mass", "150 t"],
    [12756, "unit:km", "12,756 km"],
    [0.05, "unit:km/h", "0.05 km/h"],
    [7692024, "unit:km²", "7,692,024 km²"],
  ] as const)("%d as %s is %s", (value, format, shown) => {
    expect(formatValue(value, format)).toBe(shown);
  });
});

describe("shareText", () => {
  it("shows the score, rank and one square per slot, and no item", () => {
    const tags = ["out", "lock", "lock", "lock", "out", "lock", "lock", "out", "lock", "lock"] as const;
    const text = shareText("2026-11-27", tags);
    const lines = text.split("\n");
    expect(lines[0]).toBe("Locked In · Nov 27");
    expect(lines[1]).toBe("7/10 in order · Soft focus");
    expect(lines[2]).toBe("🟥🟩🟩🟩🟥🟩🟩🟥🟩🟩");
    expect(lines[3]).toMatch(/\/locked-in\?ref=share$/);
    for (const item of BANK[0].items) expect(text).not.toContain(item.name);
  });
});
