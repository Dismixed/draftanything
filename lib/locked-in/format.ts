import type { ValueFormat } from "./types";

function num(n: number, maxDecimals = 2): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: maxDecimals });
}

/** A locked value as the row shows it, e.g. 1889, "12,756 km", "1.2 t". */
export function formatValue(value: number, format: ValueFormat): string {
  if (format === "year") return String(value);
  if (format === "number") return num(value);
  if (format === "millions") return `${num(value, 1)}m`;
  if (format === "mass") {
    if (value < 1) return `${num(value * 1000, 1)} g`;
    if (value < 1000) return `${num(value, 1)} kg`;
    return `${num(value / 1000, 1)} t`;
  }
  return `${num(value)} ${format.slice("unit:".length)}`;
}
