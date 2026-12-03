import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/lib/supabase/database.types";

type Db = SupabaseClient<Database>;

export interface Player {
  userId: string | null;
  guestId: string | null;
}

export interface StoredPlay {
  slots: number[];
  score: number;
}

function toSlots(raw: Json): number[] {
  return Array.isArray(raw) ? raw.filter((s): s is number => typeof s === "number") : [];
}

async function findOwn(db: Db, date: string, player: Player): Promise<StoredPlay | null> {
  const query = db.from("locked_in_plays").select("slots, score").eq("play_date", date);
  const { data, error } = await (player.userId ? query.eq("user_id", player.userId) : query.eq("guest_id", player.guestId!)).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? { slots: toSlots(data.slots), score: data.score } : null;
}

/**
 * Stores the player's board for the day and returns the one that counts. The first board
 * of the day is kept; a later post never replaces it. `created` is true only for the call
 * that stored it.
 */
export async function recordPlay(
  db: Db,
  date: string,
  listId: string,
  play: StoredPlay,
  player: Player,
): Promise<StoredPlay & { created: boolean }> {
  const existing = await findOwn(db, date, player);
  if (existing) return { ...existing, created: false };

  const { error } = await db.from("locked_in_plays").insert({
    play_date: date,
    list_id: listId,
    slots: play.slots as unknown as Json,
    score: play.score,
    user_id: player.userId,
    guest_id: player.userId ? null : player.guestId,
  });
  if (error) {
    // Two posts from the same player can race; the unique index lets one in.
    const raced = await findOwn(db, date, player);
    if (raced) return { ...raced, created: false };
    throw new Error(error.message);
  }
  return { ...play, created: true };
}

/** How many boards were finished on `date`. */
export async function countDay(db: Db, date: string): Promise<number> {
  const { count, error } = await db.from("locked_in_plays").select("id", { count: "exact", head: true }).eq("play_date", date);
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** The intro shows a count only from this many players up, like the other dailies. */
export const COUNT_FLOOR = 25;
