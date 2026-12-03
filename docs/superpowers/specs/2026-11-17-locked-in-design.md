# Locked In

**Date:** 2026-11-17
**Status:** Direction approved in conversation; awaiting review of this spec.

Approved mocks:
- Focus direction, desktop: https://claude.ai/artifact/6bxTBbDcRsvqdsYGeXAu8L (tab "Focus · side")
- Full flow (busy board, end, share): https://claude.ai/artifact/VtGVKFZh1KoJYnKA6PZCZ1
- Intro: https://claude.ai/artifact/QKWw6PDTUtSd3ESLY8Hxe5 (tab "A+ · Refined")

## Goal

A new daily ordering game. Everyone gets the same list of ten items each day, and every list has a hidden true order (a year, a size, a count). Items appear one at a time, and the player locks each into a slot from 1 to 10 before seeing the next. A tap focuses a slot and a second tap locks it, so a mis-tap can be undone. The value is revealed the moment a tile locks, and from then on it never moves. At the end the board slides into the true order, and the player sees which items they had to move.

The look is a camera's focus lock. The current item is the subject in a viewfinder. Locking it sends the focus brackets onto a row, and the row snaps into focus.

## Soft launch

Same path as Dead Reckoning:

- Lives at `/locked-in`.
- Not in the game registry, the home lineup, the Sweep, the sitemap or the daily review. The page is `noindex`.
- One new table, `locked_in_plays`. Nothing else in the database changes. The game still works if that table is missing; only the player count on the intro goes away.
- Joining the dailies is a second step (see "Joining the dailies").

## The day

- Resets at midnight US Eastern, like every other daily (`dailyDate()` in `lib/daily-day.ts`).
- List number = days since launch, plus one. Day *n* takes list *n mod bank length*, so the day is the same for everyone and nothing needs storing.
- The ten items come in a fixed order for the day: a shuffle seeded by the date. Everyone sees the same items in the same order.

## The lists

Lists live in a server-only bank, `lib/locked-in/bank.ts`, like Dead Reckoning's. Only the day's list is sent to the browser.

Each list has:

| Field | Example | Notes |
|---|---|---|
| `id` | `landmarks-opened` | Stable. Stored with each play. |
| `title` | Landmarks | The intro's "Today's list" and the end panel. |
| `orderBy` | by the year they opened | Read after the title. |
| `low` / `high` | Oldest / Newest | Labels for slot 01 and slot 10. Slot 1 is always the low end. |
| `format` | `year` | How a value is shown: `year` (no comma), `number` (commas), `millions`, `mass` (stored in kg, shown as g, kg or t), or a unit (`m`, `km`, `km/h`, `km²`, `g`). |
| `items` | ten `{ id, name, value }` | Exactly ten. Every value distinct, so there are no ties. |
| `source` | Wikipedia, each landmark's article | Kept in the bank, not shown. |

- The first 21 lists (three weeks before a repeat) are drafted in `docs/superpowers/specs/2026-11-17-locked-in-lists.md`, waiting for a fact-check. **The bank needs to grow before joining the dailies.**
- A unit test checks every list: ten items, distinct values, distinct names, names that fit a row (about 24 characters at most), and a valid format.

## Layout

The type is Barlow Condensed (via `next/font`), set in near-white or near-black (following the site theme; dark is the default), with focus green for a lock and red for out of order. Faint rule-of-thirds lines cross the whole screen.

- **Header band:** the wordmark "Locked **in**", the list's rule ("Order by year opened · 1 = oldest"), and the turn count (5 / 10).
- **Desktop (1024px and wider):** the viewfinder sits on the left (about 500px) and the list on the right. The viewfinder has corner brackets and SUBJECT / AF-S readouts. The current item is set large, with ten progress ticks along the bottom (green or red as each one locks) and "Tap a row to lock focus" under it.
- **Phone and narrow screens:** the viewfinder sits above the list, with the same contents at a smaller size.
- **Rows:** slot number, name, value. Empty rows show a dash placeholder. Row 01 shows the list's `low` label and row 10 its `high` label until something locks there.

## A turn

- The current item sits in the viewfinder. A faint bracket wanders between the empty rows, and on desktop it jumps to the row you hover.
- **Focus, then lock** (a camera's half-press, then full press):
  - **First tap on an empty row focuses it.** The brackets fly from the viewfinder to the row, overshoot, pull in and settle (about 620ms; taps are ignored meanwhile). The row pulses and the viewfinder shows "Tap again to lock" with **Lock** and **Undo** buttons. Nothing is revealed yet.
  - **Undo** (the button, or Esc) sends the brackets back to the viewfinder. Tapping a different empty row moves the focus there instead.
  - **A second tap on the focused row, or Lock, locks it.** The row flashes once, and the name and value sharpen out of a blur. A tag on the bracket reads **LOCK** (green) or **OUT** (red). The tag fades after about 1.5 seconds and leaves thin corner brackets in the same colour on the row. The same lock can flip the tags of earlier rows (see below).
- **Once the value shows, a lock is final.** Undoing after the reveal would let a player see the answer and re-place the item, so undo only covers the moment between focus and lock.
- The subject in the viewfinder blurs out, and the next item pulls into focus.
- **Keyboard:** keys 1–9 and 0 focus slots 1–10. Arrow keys move the focus between empty rows. Enter locks and Esc undoes. Every row is a button labelled like "Slot 3, empty". A live region announces each step, for example "Focused on slot 3" and then "Eiffel Tower, 1889, slot 3, in order".
- **Reduced motion:** no flight. The brackets appear on the row, the value shows without a blur, and the wandering bracket stays still.

## LOCK and OUT, and the score

- **The board is re-judged after every lock.** The LOCK tiles are the largest set of locked tiles that are already in true order relative to each other (reading from slot 1 to slot 10, their values rise). Every other tile is OUT.
- **Score = the number of LOCK tiles once all ten are in, out of 10,** shown as "7/10 in order". It is the most items that could stay where you put them, and the OUT tiles are exactly the rows that move at the end.
- **Tags can change.** A new lock can show that an earlier LOCK tile was the odd one out (it flips to OUT), or that an OUT tile fits after all (it flips to LOCK). A flipped row shudders once and shows its new tag for about 1.5 seconds. The live region announces it ("Statue of Liberty is now out of order").
- **When two verdicts are equally good,** the one that changes least from the previous verdict wins (keep as many of the previous LOCK tiles as possible), then the one that keeps earlier locks.
- **Why this and not "OUT is final":** the first play-test used final tags, and a board with just two pairs swapped scored 3/10. Its second lock went far from its true place, and every later tile that disagreed with it came out OUT. Judging the whole board again scores the same board 7/10. Chosen on 2026-11-27.
- The server recomputes the tags and the score by replaying the locks in order (`judge` in `lib/locked-in/judge.ts`, shared with the browser); the client never sends a score. With at most ten tiles, every subset is checked (1,024), so the replay is cheap.

**Rank**, named for focus, not a finish line:

| Score | Rank |
|---|---|
| 10 | Tack sharp |
| 8–9 | In focus |
| 6–7 | Soft focus |
| 4–5 | Blurry |
| 0–3 | Out of focus |

The rank word is drawn with a CSS blur to match: none at Tack sharp, up to about 4px at Out of focus.

## The intro

The A+ mock. It follows the shared daily intro rules (`docs/superpowers/specs/2026-10-14-daily-intros-design.md`) wherever they apply during the soft launch.

- The viewfinder holds: the date and AF-S readouts, the wordmark (desktop only; on phone it stays in the header), "Today's list", the list title set largest (84px on desktop, 48px on phone), the `orderBy` line, the pitch, Play, and the player count.
- Pitch: "Ten things, one at a time. Lock each into a slot from 1 to 10 before you see the next. The answer shows the moment it locks."
- The board on the right (desktop) or below (phone) is empty, with the low and high labels on rows 01 and 10. It runs the demo: three items from a fixed demo list (fast food chains by year founded) lock one after another on a loop, then clear. The demo never uses today's list.
- Player count: "1,240 played today", from `locked_in_plays`, shown only at 25 or more. Below that: "Fresh list. Set the bar."
- Play starts the game in place. A player who has already started or finished today goes straight to the game or the end screen.

## The end

- The board opens in the order you locked it, with each OUT row tagged "Moves to 02".
- About 1.2 seconds later every row slides to its true slot. OUT rows blur as they travel and sharpen when they land (a focus pull), and their tags change to "You put 01". LOCK rows glide into place without a blur, because they were already in the right order. Slot numbers update to the true slots.
- A **Yours / Correct** toggle slides the board back and forth as often as you like.
- The panel (in the viewfinder on desktop, above the board on phone) shows the date and list title, the score ("7 / 10 in order · 3 had to move"), the blurred rank, Share, the toggle, and "Next list in 6h 12m".
- Reduced motion: the rows swap without sliding.

## Share

- Text, in the shared format (`lib/share/share-text.ts`):
  ```
  Locked In · Nov 17
  7/10 in order · Soft focus
  🟥🟩🟩🟩🟥🟩🟩🟥🟩🟩
  <result link>
  ```
  There is one square per slot in the order you placed them: 🟩 for LOCK, 🟥 for OUT. It never shows an item name or a value.
- Soft launch: Share copies this text and links to `/locked-in`.
- The share image (dark viewfinder, score, blurred rank, ten bracketed bars with ↓1 / ↑2 for moved rows, no spoilers) is designed but is built when the game joins the dailies.

## Server

- `GET /api/locked-in/daily` returns today's list: title, labels, format and the ten items in today's order, **with their values**. Values are sent up front so a lock reveals instantly with no round trip. A player could read them in dev tools; there is no prize to protect, as with Dead Reckoning.
- `POST /api/locked-in/finish` takes `{ date, listId, slots }`, where `slots[i]` is the slot the i-th item of the day went into. The server checks the list and date, replays the locks, recomputes the tags and the score, and stores the first play of the day per player (signed-in user or guest session). A repeat post returns the stored play. The response is `{ score, tags, slots }`.
- The `locked_in_plays` table has: `play_date`, `list_id`, `slots` (jsonb, ten entries), `score` (0–10, checked), and `user_id` or `guest_id` (exactly one). It is unique per player per day, indexed by day, has row-level security on, and is accessible to the service role only. It follows `202611160000_dead_reckoning.sql`.
- The intro's count reads today's rows from this table (through `lib/daily-intro/count-service.ts` once the game joins; through its own small route during the soft launch).

## Saved on the device

- Today's locks, after each lock, so a refresh resumes mid-game or goes straight to the end screen.
- Best effort: the game works without storage.
- During the soft launch the game keeps its own record of days played. It moves into the shared streak store when it joins, carried over once, as with Dead Reckoning.

## Analytics

- `locked_in_started`, `locked_in_focused` (`{ turn, slot }`), `locked_in_undo` (`{ turn }`), `locked_in_locked` (`{ turn, slot, ok, flipped }`), `locked_in_finished` (`{ score }`), `locked_in_shared`, and `locked_in_toggle` (Yours / Correct).
- Nothing is sent from dev servers or test plays (the PostHog token is blanked, as in the repo's practice).

## Files

- `app/locked-in/` (page, layout, CSS)
- `components/locked-in/` (game, viewfinder, board, end, intro)
- `lib/locked-in/` (bank, daily service, judge and score, shuffle, storage, share text), with tests
- `app/api/locked-in/daily` and `app/api/locked-in/finish`
- `supabase/migrations/202611270000_locked_in.sql`, plus `lib/supabase/database.types.ts`

## Tests

- **Judge:** LOCK and OUT for a replayed set of locks: a wild early lock costing one point, tags flipping, the least-change tie-break, edges at slots 1 and 10, all-correct and reversed boards, and the LOCK tiles always being in true order.
- **Score and rank:** each band.
- **Shuffle:** the same date gives the same order, and different dates give different orders.
- **Bank:** the checks listed under "The lists".
- **Finish route:** it recomputes rather than trusts, rejects a wrong list or date and malformed locks, and keeps only the first play.
- **Share text:** the format and squares, with no item names.
- **One Playwright run:** intro → ten locks → end slide → copy share, on a separate port and with the PostHog token blanked.

## Joining the dailies (second step)

These steps follow Dead Reckoning's `2c7074a`:

- Registry entry, site colours (focus green; check it against Slippery Slope's lime), the home card preview, about text and FAQ, sitemap and search.
- The shared intro plumbing (`useDailyIntro`, `use-intro-count`) and the shared finish components under the result (today's games, Sweep, up next).
- Streak store, carried over once, and the Sweep from the joining date (`SWEEP_SINCE`).
- Share image and the `/s/locked-in` result page, plus a "Can you get it in order?" line in `result-link.ts`.
- Optionally, a launch notice like Dead Reckoning's.

## Out of scope

- Sound.
- An admin page for the bank, and the daily review: lists are picked by date.
- Comparing your board with other players (average score, most-missed item). The table stores enough to add this later.
- Undo after a value is revealed, hints, or a timer.
