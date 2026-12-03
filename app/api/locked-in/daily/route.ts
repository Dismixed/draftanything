import { NextResponse } from "next/server";
import { dailyDate } from "@/lib/daily-day";
import { listFor } from "@/lib/locked-in/daily-service";
import { COUNT_FLOOR, countDay } from "@/lib/locked-in/play-service";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Today's list, worked out from the date alone, so it is the same for everyone. The values
 * come with it so a lock reveals at once. Also the intro's player count, or null below the
 * floor or when the table can't be read.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const date = dailyDate();
  let count: number | null = null;
  try {
    const n = await countDay(createAdminClient(), date);
    count = n >= COUNT_FLOOR ? n : null;
  } catch {
    // No table yet, or no database: the intro shows its no-number line.
  }
  return NextResponse.json({ list: listFor(date), count }, { headers: { "Cache-Control": "no-store" } });
}
