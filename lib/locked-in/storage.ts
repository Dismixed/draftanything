/** What Locked In keeps on the device. Every read and write is best-effort. */

import { SLOTS } from "./types";

const DAY_KEY = (date: string) => `locked-in:v1:day:${date}`;
const DAYS_KEY = "locked-in:v1:days";

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the game carries on without it */
  }
}

/**
 * Today's locks so far: `slots[i]` is the slot the i-th item went into. Anything that
 * doesn't belong to today's list, or isn't a clean run of different slots, is ignored.
 */
export function loadSlots(date: string, listId: string): number[] {
  const raw = read(DAY_KEY(date)) as { listId?: unknown; slots?: unknown } | null;
  if (!raw || raw.listId !== listId || !Array.isArray(raw.slots)) return [];
  const out: number[] = [];
  for (const s of raw.slots) {
    if (!Number.isInteger(s) || s < 0 || s >= SLOTS || out.includes(s)) break;
    out.push(s);
  }
  return out.slice(0, SLOTS);
}

export function saveSlots(date: string, listId: string, slots: readonly number[]) {
  write(DAY_KEY(date), { listId, slots });
}

/** Days with a finished board, for the streak once the game joins the dailies. */
export function markPlayed(date: string) {
  const raw = read(DAYS_KEY);
  const days = Array.isArray(raw) ? raw.filter((d): d is string => typeof d === "string") : [];
  if (!days.includes(date)) write(DAYS_KEY, [...days, date].slice(-400));
}
