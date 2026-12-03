import { describe, expect, it } from "vitest";
import { isFullBoard, judge, judgeSteps, rankFor, score, trueSlots } from "./judge";

// Values 0..9 make the true slot of each item equal to its value.
const v = (...xs: number[]) => xs;

describe("judge", () => {
  it("marks a perfect board all LOCK", () => {
    const values = v(4, 9, 2, 6, 0, 7, 3, 8, 1, 5);
    expect(judge(values, values)).toEqual(Array(10).fill("lock"));
    expect(score(judge(values, values))).toBe(10);
  });

  it("marks the first lock LOCK wherever it goes", () => {
    expect(judge([3], [9])).toEqual(["lock"]);
  });

  it("marks a tile OUT when it can't sit in order with the others", () => {
    // 5 in slot 4, then 7 in slot 2 (below it, but bigger): one of them has to go, and the
    // earlier lock stays.
    expect(judge([4, 2], v(5, 7))).toEqual(["lock", "out"]);
  });

  it("scores the most items that could stay put, so a wild early lock costs one point, not many", () => {
    // The oldest item (0) locked in slot 5, then three newer ones below it in true order.
    // Keeping the three and moving the anchor beats keeping the anchor alone.
    const slots = [5, 0, 1, 2];
    const values = v(0, 6, 7, 8);
    expect(judge(slots, values)).toEqual(["out", "lock", "lock", "lock"]);
  });

  it("flips an earlier tile once a later lock shows it was the odd one out", () => {
    const steps = judgeSteps([5, 0, 1], v(0, 6, 7));
    expect(steps[0]).toEqual(["lock"]);
    // 6 below the 0: a tie, and the earlier lock keeps its LOCK.
    expect(steps[1]).toEqual(["lock", "out"]);
    // 7 joins 6: now two can stay if the 0 moves, so the verdict flips both.
    expect(steps[2]).toEqual(["out", "lock", "lock"]);
  });

  it("changes as little as it can between locks", () => {
    // A and B conflict (tie, A stays). C fits with A as well as B: the verdict keeps A.
    const steps = judgeSteps([4, 2, 9], v(5, 7, 9));
    expect(steps[1]).toEqual(["lock", "out"]);
    expect(steps[2]).toEqual(["lock", "out", "lock"]);
  });

  it("handles the edges at slot 1 and slot 10", () => {
    expect(judge([0, 9], v(1, 9))).toEqual(["lock", "lock"]);
    expect(judge([9, 0], v(1, 9))).toEqual(["lock", "out"]);
  });

  it("scores a fully reversed board 1", () => {
    const slots = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const values = v(9, 8, 7, 6, 5, 4, 3, 2, 1, 0);
    expect(score(judge(slots, values))).toBe(1);
  });

  it("scores the play-test board fairly: two swaps cost three points, not seven", () => {
    // The board from the first play-test, which "OUT is final" scored 3/10.
    const truth = [0, 1, 7, 4, 8, 9, 2, 5, 3, 6];
    const slots = [0, 8, 7, 4, 1, 9, 3, 5, 2, 6];
    expect(score(judge(slots, truth))).toBe(7);
  });

  it("always keeps the LOCK tiles in true order", () => {
    const slots = [3, 7, 1, 9, 0, 5, 2, 8, 4, 6];
    const values = v(6, 2, 8, 1, 9, 0, 4, 7, 3, 5);
    for (const tags of judgeSteps(slots, values)) {
      const kept = tags
        .map((t, i) => (t === "lock" ? i : -1))
        .filter((i) => i >= 0)
        .sort((a, b) => slots[a] - slots[b]);
      for (let k = 1; k < kept.length; k++) expect(values[kept[k - 1]]).toBeLessThan(values[kept[k]]);
    }
  });
});

describe("rank", () => {
  it.each([
    [10, "Tack sharp"],
    [9, "In focus"],
    [8, "In focus"],
    [7, "Soft focus"],
    [6, "Soft focus"],
    [5, "Blurry"],
    [4, "Blurry"],
    [3, "Out of focus"],
    [0, "Out of focus"],
  ])("%i is %s", (points, name) => {
    expect(rankFor(points).name).toBe(name);
  });

  it("gets blurrier as the score drops", () => {
    expect(rankFor(10).blur).toBe(0);
    expect(rankFor(2).blur).toBeGreaterThan(rankFor(7).blur);
  });
});

describe("isFullBoard", () => {
  it("accepts ten different slots 0-9", () => {
    expect(isFullBoard([3, 1, 4, 0, 5, 9, 2, 6, 8, 7])).toBe(true);
  });
  it.each([
    [[0, 1, 2]],
    [[0, 0, 1, 2, 3, 4, 5, 6, 7, 8]],
    [[0, 1, 2, 3, 4, 5, 6, 7, 8, 10]],
    [[0, 1, 2, 3, 4, 5, 6, 7, 8, 1.5]],
  ])("rejects %j", (slots) => {
    expect(isFullBoard(slots)).toBe(false);
  });
});

describe("trueSlots", () => {
  it("gives each item its place in sorted order", () => {
    expect(trueSlots([1889, 1883, 2010])).toEqual([1, 0, 2]);
  });
});
