-- Locked In: one row per player per day, written when the board is finished.
-- The intro's player count is read from these rows.

create table public.locked_in_plays (
  id         uuid primary key default extensions.gen_random_uuid(),
  play_date  date not null,
  -- Which list the day's board was (the bank's list id), so old plays stay readable
  -- if the bank changes.
  list_id    text not null,
  -- Ten slots (0-9), one per item in the order the items came.
  slots      jsonb not null,
  -- Tiles marked LOCK, recomputed on the server by replaying the slots.
  score      smallint not null,
  user_id    uuid references public.profiles(id) on delete cascade,
  guest_id   uuid references public.guest_sessions(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint locked_in_plays_score_range
    check (score >= 0 and score <= 10),
  constraint locked_in_plays_slots_shape
    check (jsonb_typeof(slots) = 'array' and jsonb_array_length(slots) = 10),
  constraint locked_in_plays_one_player
    check (num_nonnulls(user_id, guest_id) = 1)
);

create unique index locked_in_plays_user_uidx
  on public.locked_in_plays (play_date, user_id) where user_id is not null;

create unique index locked_in_plays_guest_uidx
  on public.locked_in_plays (play_date, guest_id) where guest_id is not null;

create index locked_in_plays_day_idx
  on public.locked_in_plays (play_date);

alter table public.locked_in_plays enable row level security;

-- Only the server reads and writes this table, through the service role.
revoke all on table public.locked_in_plays from anon, authenticated;
