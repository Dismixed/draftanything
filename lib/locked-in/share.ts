import { formatShareDate } from "@/lib/share/share-text";
import { absoluteUrl } from "@/lib/seo";
import type { Tag } from "./judge";
import { rankFor, score } from "./judge";

/**
 * The share text, in the shared format. `tagsBySlot` runs slot 1 to slot 10, one square each,
 * so it shows where the misses were without naming an item or a value.
 */
export function shareText(date: string, tagsBySlot: readonly Tag[]): string {
  const points = score(tagsBySlot);
  return [
    `Locked In · ${formatShareDate(date)}`,
    `${points}/10 in order · ${rankFor(points).name}`,
    tagsBySlot.map((t) => (t === "lock" ? "🟩" : "🟥")).join(""),
    // Soft launch: no result page yet, so the link goes to the game.
    `${absoluteUrl("/locked-in")}?ref=share`,
  ].join("\n");
}
