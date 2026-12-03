import { z } from "zod/v4";
import { ensureGuestSession } from "@/features/guest/session";
import { dailyDate } from "@/lib/daily-day";
import { listFor } from "@/lib/locked-in/daily-service";
import { isFullBoard, judge, score } from "@/lib/locked-in/judge";
import { recordPlay, type Player } from "@/lib/locked-in/play-service";
import { getPostHogClient, withRequestIdentity } from "@/lib/posthog-server";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  listId: z.string().min(1).max(80),
  // The slot (0-9) each item went into, in the order the items came.
  slots: z.array(z.number().int()).length(10),
});

const invalid = (error = "INVALID_INPUT", status = 400) => Response.json({ error }, { status });

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

async function signedInUserId(): Promise<string | null> {
  try {
    const supa = await createClient();
    const { data } = await supa.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

/**
 * Records today's board (the first one counts). The tags and the score are worked out here
 * by replaying the slots against the day's values; the browser never sends a score. If the
 * database can't be reached the board isn't stored, and the score still comes back.
 */
export async function POST(request: Request) {
  for (const [key, max] of [[`li-finish:${clientKey(request)}`, 20], ["li-finish", 300]] as const) {
    const limit = checkRateLimit(key, max, 60_000);
    if (!limit.allowed) {
      return Response.json(
        { error: "RATE_LIMITED" },
        { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } },
      );
    }
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalid();
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success || !isFullBoard(parsed.data.slots)) return invalid();

  const date = dailyDate();
  // A board started before midnight belongs to a day that is over; it is not stored.
  if (parsed.data.date !== date) return invalid("DAY_OVER", 409);
  const list = listFor(date);
  if (parsed.data.listId !== list.id) return invalid("WRONG_LIST", 409);

  const values = list.items.map((i) => i.value);
  let counted = { slots: parsed.data.slots, score: score(judge(parsed.data.slots, values)) };

  try {
    const db = createAdminClient();
    const userId = await signedInUserId();
    const player: Player = { userId, guestId: userId ? null : (await ensureGuestSession()).guestId };
    const play = await recordPlay(db, date, list.id, counted, player);
    counted = { slots: play.slots, score: play.score };
    // Once per player per day: the end screen posts again on every reload.
    if (play.created) {
      const posthog = getPostHogClient();
      posthog.capture(
        withRequestIdentity(
          request,
          {
            event: "locked_in_board_finished",
            properties: { date, list: list.id, list_number: list.number, score: play.score, signed_in: userId !== null },
          },
          userId ?? player.guestId ?? undefined,
        ),
      );
      await posthog.flush();
    }
  } catch (err) {
    console.error("Locked In could not store the day's board:", err);
  }

  return Response.json({ score: counted.score, tags: judge(counted.slots, values), slots: counted.slots });
}
