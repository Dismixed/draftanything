import "server-only";

import { BANK } from "./bank";
import { bankIndex, dayOrder, listNumber } from "./day";
import type { DayList } from "./types";

/**
 * How many lists from the start of the bank are in play. Only Landmarks for now: the rest
 * are drafted from memory and wait on a fact-check (see the ⚠ rows in
 * docs/superpowers/specs/2026-11-17-locked-in-lists.md). Raise this as lists are checked.
 */
export const LIVE_LISTS = 1;

/** The list for `date`, with its items in the day's order. Worked out from the date alone. */
export function listFor(date: string): DayList {
  const list = BANK[bankIndex(date, Math.min(LIVE_LISTS, BANK.length))];
  return {
    date,
    number: listNumber(date),
    id: list.id,
    title: list.title,
    orderBy: list.orderBy,
    low: list.low,
    high: list.high,
    format: list.format,
    items: dayOrder(list.items, date, list.id).map((item) => ({ ...item })),
  };
}
