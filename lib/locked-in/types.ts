/** Shapes shared by the server (the bank, the routes) and the game in the browser. */

/**
 * How a value is shown once it locks.
 * - `year`: 1889, no comma.
 * - `number`: 1,440, with commas.
 * - `millions`: 84.5m.
 * - `mass`: stored in kilograms, shown as g, kg or t, whichever reads best.
 * - `unit:<u>`: the number with a unit after it, e.g. `unit:km` → "12,756 km".
 */
export type ValueFormat = "year" | "number" | "millions" | "mass" | `unit:${string}`;

export interface ListItem {
  id: string;
  name: string;
  value: number;
}

/** One day's list as the bank holds it. Slot 1 is always the low end. */
export interface BankList {
  id: string;
  /** "Landmarks": the intro's "Today's list" and the end panel. */
  title: string;
  /** "by the year they opened": read after the title. */
  orderBy: string;
  /** Labels for slot 01 and slot 10, e.g. "Oldest" and "Newest". */
  low: string;
  high: string;
  format: ValueFormat;
  /** Exactly ten, every value different. Written in any order: the day shuffles them. */
  items: readonly ListItem[];
  /** Kept with the list for fact-checking; not shown. */
  source: string;
}

/** Today's list as the browser gets it: the items in today's order, with their values. */
export interface DayList {
  date: string;
  /** List number since launch, 1 on launch day. */
  number: number;
  id: string;
  title: string;
  orderBy: string;
  low: string;
  high: string;
  format: ValueFormat;
  items: ListItem[];
}

export const SLOTS = 10;
