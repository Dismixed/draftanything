/**
 * LOCK or OUT, the score and the rank. Pure, so the browser and the server agree.
 *
 * The board is re-judged after every lock. The LOCK tiles are the largest set of locked
 * tiles that are already in true order relative to each other (reading slot 1 to slot 10,
 * their values rise); every other tile is OUT. So the score is always the most items that
 * could stay where you put them, and the OUT tiles are exactly the rows that move at the end.
 *
 * Because of that, a tag can change: a new lock can show that an earlier LOCK tile is the
 * odd one out, and it flips to OUT (or the other way round). When more than one set is
 * equally large, the verdict changes as little as possible from the one before: it keeps
 * as many of the previous LOCK tiles as it can, then prefers tiles locked earlier.
 */

import { SLOTS } from "./types";

export type Tag = "lock" | "out";

/** Bit i set = the i-th lock is in the set. */
type Mask = number;

function bits(mask: Mask): number {
  let n = 0;
  for (let m = mask; m; m &= m - 1) n++;
  return n;
}

/** True when the locks in `mask`, read in slot order, have rising values. */
function inOrder(mask: Mask, slots: readonly number[], values: readonly number[]): boolean {
  const picked: number[] = [];
  for (let i = 0; i < slots.length; i++) if (mask & (1 << i)) picked.push(i);
  picked.sort((a, b) => slots[a] - slots[b]);
  for (let k = 1; k < picked.length; k++) if (values[picked[k - 1]] >= values[picked[k]]) return false;
  return true;
}

/**
 * The LOCK set for the first `n` locks: as large as possible, then the most overlap with
 * `previous`, then earlier locks first. At most 2^10 sets, so checking them all is cheap.
 */
function bestSet(n: number, slots: readonly number[], values: readonly number[], previous: Mask): Mask {
  let best = 0;
  let bestSize = -1;
  let bestOverlap = -1;
  for (let mask = 0; mask < 1 << n; mask++) {
    const size = bits(mask);
    if (size < bestSize) continue;
    if (!inOrder(mask, slots, values)) continue;
    const overlap = bits(mask & previous);
    const better =
      size > bestSize ||
      (size === bestSize &&
        (overlap > bestOverlap ||
          // Earlier locks first: of two sets, the one holding the earliest lock they disagree on wins.
          (overlap === bestOverlap && (lowestBit(mask ^ best) & mask) !== 0)));
    if (better) {
      best = mask;
      bestSize = size;
      bestOverlap = overlap;
    }
  }
  return best;
}

function lowestBit(mask: Mask): number {
  return mask & -mask;
}

function tagsOf(mask: Mask, n: number): Tag[] {
  return Array.from({ length: n }, (_, i) => (mask & (1 << i) ? "lock" : "out"));
}

/**
 * Judges a game. `slots[i]` is the slot (0–9) the i-th item was locked into, in the order
 * the items came; `values[i]` is that item's value. Returns one tag per item, in the same
 * order, as the board stands after the last lock.
 */
export function judge(slots: readonly number[], values: readonly number[]): Tag[] {
  return judgeSteps(slots, values).at(-1) ?? [];
}

/** The board's tags after each lock in turn: `steps[k]` is the verdict once k+1 items are locked. */
export function judgeSteps(slots: readonly number[], values: readonly number[]): Tag[][] {
  const steps: Tag[][] = [];
  let previous: Mask = 0;
  for (let n = 1; n <= slots.length; n++) {
    previous = bestSet(n, slots, values, previous);
    steps.push(tagsOf(previous, n));
  }
  return steps;
}

export function score(tags: readonly Tag[]): number {
  return tags.filter((t) => t === "lock").length;
}

export interface Rank {
  name: string;
  /** How soft the rank word is drawn, in px at a 46px word (scaled with the text): Tack sharp is crisp. */
  blur: number;
}

const RANKS: ReadonlyArray<readonly [min: number, rank: Rank]> = [
  [10, { name: "Tack sharp", blur: 0 }],
  [8, { name: "In focus", blur: 0.6 }],
  [6, { name: "Soft focus", blur: 1.4 }],
  [4, { name: "Blurry", blur: 2.4 }],
  [0, { name: "Out of focus", blur: 3.6 }],
];

export function rankFor(points: number): Rank {
  return (RANKS.find(([min]) => points >= min) ?? RANKS[RANKS.length - 1])[1];
}

/** True when `slots` is a full game: ten different slots, each 0–9. */
export function isFullBoard(slots: readonly unknown[]): slots is number[] {
  return (
    slots.length === SLOTS &&
    slots.every((s) => Number.isInteger(s) && (s as number) >= 0 && (s as number) < SLOTS) &&
    new Set(slots).size === SLOTS
  );
}

/** The true slot (0–9) of each item, in the order the items came. */
export function trueSlots(values: readonly number[]): number[] {
  const sorted = [...values].sort((a, b) => a - b);
  return values.map((v) => sorted.indexOf(v));
}
