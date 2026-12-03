/** Which list a date gets, and the order its items come in. Same for everyone, nothing stored. */

/** List 1 ran on this day. */
export const LAUNCH_DATE = "2026-12-03";

const MS_PER_DAY = 86_400_000;

export function daysSinceLaunch(date: string): number {
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${LAUNCH_DATE}T00:00:00Z`)) / MS_PER_DAY);
}

export function listNumber(date: string): number {
  return daysSinceLaunch(date) + 1;
}

/** Index into a bank of `length` lists for `date`; wraps round once the bank runs out. */
export function bankIndex(date: string, length: number): number {
  const d = daysSinceLaunch(date);
  return ((d % length) + length) % length;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32: a small seeded generator, so the shuffle is the same on every machine. */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The items in the order they come on `date`: a Fisher–Yates shuffle seeded by the date and list. */
export function dayOrder<T>(items: readonly T[], date: string, listId: string): T[] {
  const out = [...items];
  const rand = seeded(hash(`${date}:${listId}`));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
