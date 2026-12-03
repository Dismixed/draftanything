import "server-only";

import { BANK } from "./bank";
import { bankIndex, dayOrder, listNumber } from "./day";
import type { DayList } from "./types";

/** The list for `date`, with its items in the day's order. Worked out from the date alone. */
export function listFor(date: string): DayList {
  const list = BANK[bankIndex(date, BANK.length)];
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
