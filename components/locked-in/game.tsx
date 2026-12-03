"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/analytics/track";
import { msUntilNextDailyDay } from "@/lib/daily-day";
import { formatValue } from "@/lib/locked-in/format";
import { judge, rankFor, score, trueSlots, type Tag } from "@/lib/locked-in/judge";
import { shareText } from "@/lib/locked-in/share";
import { loadSlots, markPlayed, saveSlots } from "@/lib/locked-in/storage";
import { SLOTS, type DayList } from "@/lib/locked-in/types";
import { useReducedMotion } from "@/lib/motion/use-reduced-motion";

type Phase = "loading" | "error" | "intro" | "play" | "end";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "2026-11-27" → "Fri 27 Nov", from the date string alone. */
function dateLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${d} ${MONTHS[m - 1]}`;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** The intro's demo: a list that is never a day's list, so it spoils nothing. */
const DEMO = [
  { name: "McDonald's", value: "1940", slot: 1 },
  { name: "Burger King", value: "1954", slot: 4 },
  { name: "Subway", value: "1965", slot: 7 },
];

// ---------- the brackets: positioned and flown inside the stage ----------

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function boxOf(el: Element, root: Element, padding = 0): Box {
  const r = root.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  return { x: b.left - r.left - padding, y: b.top - r.top - padding, w: b.width + padding * 2, h: b.height + padding * 2 };
}

const frame = (b: Box) => ({ transform: `translate(${b.x}px, ${b.y}px)`, width: `${b.w}px`, height: `${b.h}px` });

function placeBox(el: HTMLElement, b: Box) {
  Object.assign(el.style, frame(b));
}

/** Flies the brackets from one box to another: overshoot, pull in, settle. */
function fly(el: HTMLElement, from: Box, to: Box, reduced: boolean): Promise<void> {
  placeBox(el, to);
  if (reduced) return Promise.resolve();
  const k = Math.min(22, to.w * 0.04);
  const over = { x: to.x - k, y: to.y - k * 0.55, w: to.w + k * 2, h: to.h + k * 1.1 };
  const under = { x: to.x + k * 0.25, y: to.y + k * 0.2, w: to.w - k * 0.5, h: to.h - k * 0.4 };
  return el
    .animate([frame(from), frame(over), frame(under), frame(to)], { duration: 620, easing: "cubic-bezier(.5,0,.3,1)" })
    .finished.then(
      () => undefined,
      () => undefined,
    );
}

function Brackets({ className, refEl }: { className: string; refEl: React.Ref<HTMLDivElement> }) {
  return (
    <div className={`li-br ${className}`} ref={refEl} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}

function Corners() {
  return (
    <>
      <i className="c" />
      <i className="c" />
      <i className="c" />
      <i className="c" />
    </>
  );
}

// ---------- the game ----------

export default function LockedInGame() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("loading");
  const [list, setList] = useState<DayList | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [slots, setSlots] = useState<number[]>([]);
  const [focus, setFocus] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState<number | null>(null);
  /** Slots whose tag the last lock changed: they show the new tag briefly, like a fresh lock. */
  const [flipped, setFlipped] = useState<number[]>([]);
  const [announce, setAnnounce] = useState("");

  const stageRef = useRef<HTMLDivElement>(null);
  const vfRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLElement | null>>([]);
  const focusBr = useRef<HTMLDivElement>(null);
  const huntBr = useRef<HTMLDivElement>(null);

  // Load today's list, then pick up wherever this device left off.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/locked-in/daily", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { list: DayList; count: number | null }) => {
        if (cancelled) return;
        const saved = loadSlots(data.list.date, data.list.id);
        setList(data.list);
        setCount(data.count);
        setSlots(saved);
        setPhase(saved.length === SLOTS ? "end" : saved.length > 0 ? "play" : "intro");
      })
      .catch(() => {
        if (!cancelled) setPhase("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const values = useMemo(() => list?.items.map((i) => i.value) ?? [], [list]);
  const tags = useMemo(() => judge(slots, values), [slots, values]);
  /** What sits in each slot: the item's index in today's order, and its tag. */
  const bySlot = useMemo(() => {
    const out: Array<{ item: number; tag: Tag } | null> = Array(SLOTS).fill(null);
    slots.forEach((s, i) => (out[s] = { item: i, tag: tags[i] }));
    return out;
  }, [slots, tags]);
  const current = list && slots.length < SLOTS ? list.items[slots.length] : null;

  const hideBrackets = useCallback(() => {
    focusBr.current?.classList.add("gone");
  }, []);

  const focusOn = useCallback(
    (slot: number) => {
      if (phase !== "play" || busy || bySlot[slot] || !stageRef.current || !focusBr.current) return;
      if (focus === slot) return;
      const stage = stageRef.current;
      const row = rowRefs.current[slot];
      if (!row) return;
      const from = focus !== null && rowRefs.current[focus] ? boxOf(rowRefs.current[focus]!, stage, 3) : boxOf(vfRef.current!, stage);
      const to = boxOf(row, stage, 3);
      const br = focusBr.current;
      br.classList.remove("gone");
      setBusy(true);
      setFocus(slot);
      setAnnounce(`Focused on slot ${slot + 1}. Tap again or press Enter to lock, Escape to undo.`);
      track("locked_in_focused", { turn: slots.length + 1, slot: slot + 1 });
      fly(br, from, to, reduced).then(() => setBusy(false));
    },
    [phase, busy, bySlot, focus, reduced, slots.length],
  );

  const undo = useCallback(() => {
    if (focus === null || busy || !stageRef.current || !focusBr.current) return;
    const stage = stageRef.current;
    const from = boxOf(rowRefs.current[focus]!, stage, 3);
    setFocus(null);
    setBusy(true);
    setAnnounce("Undone. Pick a slot.");
    track("locked_in_undo", { turn: slots.length + 1 });
    fly(focusBr.current, from, boxOf(vfRef.current!, stage), reduced).then(() => {
      hideBrackets();
      setBusy(false);
    });
  }, [focus, busy, reduced, slots.length, hideBrackets]);

  const lock = useCallback(() => {
    if (focus === null || busy || !list || !current) return;
    const slot = focus;
    const next = [...slots, slot];
    const before = judge(slots, values);
    const after = judge(next, values);
    const tag = after.at(-1)!;
    // The board is re-judged after every lock, so an earlier tile can change its tag.
    const changed = before.map((t, i) => (t !== after[i] ? i : -1)).filter((i) => i >= 0);
    hideBrackets();
    setFocus(null);
    setSlots(next);
    setFresh(slot);
    setFlipped(changed.map((i) => slots[i]));
    saveSlots(list.date, list.id, next);
    const flipNote = changed
      .map((i) => `${list.items[i].name} is now ${after[i] === "lock" ? "in order" : "out of order"}`)
      .join(". ");
    setAnnounce(
      `${current.name}, ${formatValue(current.value, list.format)}, slot ${slot + 1}, ${tag === "lock" ? "in order" : "out of order"}.${flipNote ? ` ${flipNote}.` : ""}`,
    );
    track("locked_in_locked", { turn: next.length, slot: slot + 1, ok: tag === "lock", flipped: changed.length });
    if (next.length === SLOTS) {
      setBusy(true);
      window.setTimeout(() => {
        setBusy(false);
        setPhase("end");
      }, 1100);
    }
  }, [focus, busy, list, current, slots, values, hideBrackets]);

  const tapRow = useCallback(
    (slot: number) => {
      if (focus === slot) lock();
      else focusOn(slot);
    },
    [focus, lock, focusOn],
  );

  // The tag on a fresh lock fades on its own; drop the class so the row stops animating.
  useEffect(() => {
    if (fresh === null) return;
    const t = window.setTimeout(() => {
      setFresh(null);
      setFlipped([]);
    }, 1900);
    return () => window.clearTimeout(t);
  }, [fresh]);

  // Keyboard: 1–9 and 0 focus a slot, arrows move between empty slots, Enter locks, Esc undoes.
  useEffect(() => {
    if (phase !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        focusOn(e.key === "0" ? 9 : Number(e.key) - 1);
      } else if (e.key === "Enter" && focus !== null) {
        e.preventDefault();
        lock();
      } else if (e.key === "Escape") {
        undo();
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const empty = bySlot.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
        if (!empty.length) return;
        const at = focus === null ? -1 : empty.indexOf(focus);
        const step = e.key === "ArrowDown" ? 1 : -1;
        const nextIndex = at === -1 ? (step === 1 ? 0 : empty.length - 1) : (at + step + empty.length) % empty.length;
        focusOn(empty[nextIndex]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, focus, bySlot, focusOn, lock, undo]);

  // The faint bracket wanders between empty rows while nothing is focused.
  const aimHunt = useCallback((slot: number) => {
    const stage = stageRef.current;
    const row = rowRefs.current[slot];
    if (stage && row && huntBr.current) placeBox(huntBr.current, boxOf(row, stage, 3));
  }, []);
  useEffect(() => {
    if (phase !== "play" || reduced) return;
    const wander = () => {
      const empty = bySlot.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
      if (empty.length) aimHunt(empty[Math.floor(Math.random() * empty.length)]);
    };
    // Place it straight away, so it never starts from the corner of the stage.
    const first = window.setTimeout(wander, 0);
    const t = window.setInterval(wander, 1300);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, [phase, reduced, bySlot, aimHunt]);

  const start = () => {
    track("locked_in_started", { list: list?.id ?? "" });
    setPhase("play");
  };

  if (phase === "loading") {
    return (
      <div className="li">
        <div className="li-thirds" />
        <Header list={null} turn={null} />
      </div>
    );
  }
  if (phase === "error" || !list) {
    return (
      <div className="li">
        <Header list={null} turn={null} />
        <p className="li-msg">Today&apos;s list didn&apos;t load. Refresh to try again.</p>
      </div>
    );
  }
  if (phase === "intro") return <Intro list={list} count={count} onPlay={start} reduced={reduced} />;
  if (phase === "end") return <End list={list} slots={slots} reduced={reduced} />;

  const tickTags = tags;
  return (
    <div className="li">
      <div className="li-thirds" />
      <Header list={list} turn={Math.min(slots.length + 1, SLOTS)} />
      <div className="li-stage" ref={stageRef}>
        <div className="li-vf" ref={vfRef}>
          <Corners />
          <div className="li-read">
            <span>Subject</span>
            <span className="li-rec">● AF-S</span>
          </div>
          <div key={slots.length} className={`li-now ${focus !== null ? "" : reduced ? "" : "in"}`}>
            {current?.name ?? ""}
          </div>
          <div className="li-act">
          {focus !== null ? (
            <div className="li-confirm">
              <span>Tap again to lock</span>
              <button type="button" className="li-btn" onClick={lock}>
                <i />
                Lock
              </button>
              <button type="button" className="li-btn quiet" onClick={undo}>
                Undo
              </button>
            </div>
          ) : (
            <p className="li-hint">Tap a row to focus</p>
          )}
          </div>
          <div className="li-ticks" aria-hidden="true">
            {Array.from({ length: SLOTS }, (_, i) => (
              <i key={i} className={tickTags[i] ?? ""} />
            ))}
          </div>
        </div>
        <div className="li-board" role="group" aria-label={`${list.title}, ${list.orderBy}`}>
          {bySlot.map((cell, slot) => {
            const item = cell ? list.items[cell.item] : null;
            const edge = !cell && (slot === 0 ? list.low : slot === SLOTS - 1 ? list.high : "");
            return (
              <button
                key={slot}
                type="button"
                ref={(el) => {
                  rowRefs.current[slot] = el;
                }}
                className={`li-row${cell ? ` on ${cell.tag}` : ""}${edge ? " edge" : ""}${focus === slot ? " focused" : ""}${fresh === slot ? " fresh" : ""}${flipped.includes(slot) ? " flipped" : ""}`}
                aria-disabled={cell ? true : undefined}
                aria-label={item ? `Slot ${slot + 1}, ${item.name}, ${formatValue(item.value, list.format)}` : `Slot ${slot + 1}, empty`}
                onClick={() => !cell && tapRow(slot)}
                onPointerEnter={(e) => e.pointerType === "mouse" && !cell && focus === null && aimHunt(slot)}
              >
                {cell ? (
                  <span className="li-rb" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                    {fresh === slot || flipped.includes(slot) ? (
                      <b key={`${slot}-${cell.tag}`}>{cell.tag === "lock" ? "LOCK" : "OUT"}</b>
                    ) : null}
                  </span>
                ) : null}
                <span className="n">{pad(slot + 1)}</span>
                <span className="m">{item ? item.name : edge || "— — —"}</span>
                <span className="y">{item ? formatValue(item.value, list.format) : ""}</span>
              </button>
            );
          })}
        </div>
        <Brackets className={`hunt${focus !== null || busy ? " gone" : ""}`} refEl={huntBr} />
        <Brackets className="gone" refEl={focusBr} />
      </div>
      <p className="li-sr" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

function Header({ list, turn }: { list: DayList | null; turn: number | null }) {
  return (
    <header className="li-hd">
      <div className="li-mark">
        Locked <em>in</em>
      </div>
      {list ? (
        <>
          <div className="li-rule">
            Order {list.orderBy} · 1 = {list.low.toLowerCase()}
          </div>
          <div className="li-turn">{turn ? `${turn} / ${SLOTS}` : dateLabel(list.date)}</div>
        </>
      ) : null}
    </header>
  );
}

// ---------- intro ----------

function Intro({ list, count, onPlay, reduced }: { list: DayList; count: number | null; onPlay: () => void; reduced: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const vfRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const br = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);

  // Lock the three demo items one after another, then clear and go again.
  useEffect(() => {
    if (reduced) return;
    let step = 0;
    const tick = () => {
      const stage = stageRef.current;
      const el = br.current;
      if (!stage || !el || !vfRef.current) return;
      if (step === DEMO.length) {
        step = 0;
        el.classList.add("gone");
        setShown(0);
        return;
      }
      const d = DEMO[step];
      const row = rowRefs.current[d.slot];
      if (!row) return;
      el.classList.remove("gone");
      const n = ++step;
      fly(el, boxOf(vfRef.current, stage), boxOf(row, stage, 3), false).then(() => {
        setShown(n);
        window.setTimeout(() => el.classList.add("gone"), 500);
      });
    };
    const first = window.setTimeout(tick, 700);
    const loop = window.setInterval(tick, 2600);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(loop);
    };
  }, [reduced]);

  const demoAt = (slot: number) => {
    const i = DEMO.findIndex((d) => d.slot === slot);
    return i >= 0 && (reduced || i < shown) ? DEMO[i] : null;
  };

  return (
    <div className="li">
      <div className="li-thirds" />
      <Header list={list} turn={null} />
      <div className="li-stage" ref={stageRef}>
        <div className="li-vf" ref={vfRef}>
          <Corners />
          <div className="li-read">
            <span>{dateLabel(list.date)}</span>
            <span className="li-rec">● AF-S</span>
          </div>
          <div className="li-intro-copy">
            <div className="li-wordmark">
              Locked <em>in</em>
            </div>
            <div className="li-today">
              <small>Today&apos;s list</small>
              <b>{list.title}</b>
              <span>{list.orderBy}</span>
            </div>
            <p className="li-pitch">
              Ten things, one at a time. Lock each into a slot from 1 to 10 before you see the next. The answer shows the moment it
              locks.
            </p>
          </div>
          <div className="li-cta-row">
            <button type="button" className="li-btn" onClick={onPlay}>
              <i />
              Play
            </button>
            <span className="li-count">{count ? `${count.toLocaleString("en-US")} played today` : "Fresh list. Set the bar."}</span>
          </div>
        </div>
        <div>
          <div className="li-demo-tag">Demo · fast food, by year founded</div>
          <div className="li-board" aria-hidden="true">
            {Array.from({ length: SLOTS }, (_, slot) => {
              const d = demoAt(slot);
              const edge = !d && (slot === 0 ? list.low : slot === SLOTS - 1 ? list.high : "");
              return (
                <div
                  key={slot}
                  ref={(el) => {
                    rowRefs.current[slot] = el;
                  }}
                  className={`li-row${d ? " on lock fresh" : ""}${edge ? " edge" : ""}`}
                >
                  {d ? (
                    <span className="li-rb">
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : null}
                  <span className="n">{pad(slot + 1)}</span>
                  <span className="m">{d ? d.name : edge || "— — —"}</span>
                  <span className="y">{d ? d.value : ""}</span>
                </div>
              );
            })}
          </div>
        </div>
        <Brackets className="gone" refEl={br} />
      </div>
    </div>
  );
}

// ---------- end ----------

function useCountdown(): string {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setMs(msUntilNextDailyDay(Date.now()));
    const first = window.setTimeout(update, 0);
    const t = window.setInterval(update, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, []);
  if (ms === null) return "";
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `Next list in ${h}h ${m}m`;
}

function End({ list, slots, reduced }: { list: DayList; slots: number[]; reduced: boolean }) {
  const values = list.items.map((i) => i.value);
  const tags = judge(slots, values);
  const points = score(tags);
  const rank = rankFor(points);
  const truth = trueSlots(values);
  const moved = tags.filter((t) => t === "out").length;
  const [view, setView] = useState<"yours" | "correct">("yours");
  const [copied, setCopied] = useState(false);
  const countdown = useCountdown();

  // Record the board (the server keeps the first one) and slide into the true order.
  useEffect(() => {
    markPlayed(list.date);
    fetch("/api/locked-in/finish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: list.date, listId: list.id, slots }),
    }).catch(() => undefined);
    track("locked_in_finished", { score: points });
    const t = window.setTimeout(() => setView("correct"), reduced ? 0 : 1200);
    return () => window.clearTimeout(t);
    // Once per board.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tagsBySlot: Tag[] = Array(SLOTS).fill("lock");
  slots.forEach((s, i) => (tagsBySlot[s] = tags[i]));

  const share = async () => {
    const text = shareText(list.date, tagsBySlot);
    track("locked_in_shared", { score: points });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy your result:", text);
    }
  };

  const toggle = (v: "yours" | "correct") => {
    setView(v);
    track("locked_in_toggle", { view: v });
  };

  return (
    <div className="li">
      <div className="li-thirds" />
      <Header list={list} turn={null} />
      <div className="li-stage">
        <div className="li-vf">
          <Corners />
          <div className="li-read">
            <span>Result · {dateLabel(list.date)}</span>
            <span>{list.title}</span>
          </div>
          <div className="li-endtop">
            <div>
              <div className="li-score">
                <b>{points}</b>
                <small>/ {SLOTS}</small>
              </div>
              <div className="li-scorelab">
                in order{moved ? ` · ${moved} had to move` : ""}
              </div>
            </div>
            <div className="li-rank" style={{ filter: rank.blur ? `blur(${(rank.blur / 46).toFixed(3)}em)` : undefined }}>
              {rank.name}
            </div>
          </div>
          <div className="li-endbtns">
            <button type="button" className="li-btn" onClick={share}>
              <i />
              {copied ? "Copied" : "Share"}
            </button>
            <div className="li-tog" role="group" aria-label="Show the board">
              <button type="button" aria-pressed={view === "yours"} onClick={() => toggle("yours")}>
                Yours
              </button>
              <button type="button" aria-pressed={view === "correct"} onClick={() => toggle("correct")}>
                Correct
              </button>
            </div>
          </div>
          <div className="li-next">{countdown}</div>
        </div>
        <div className="li-board end" role="list" aria-label={view === "yours" ? "Your order" : "The correct order"}>
          {list.items.map((item, i) => {
            const mine = slots[i];
            const real = truth[i];
            const out = tags[i] === "out";
            const at = view === "correct" ? real : mine;
            return (
              <div
                key={item.id}
                role="listitem"
                className={`li-row on ${tags[i]}${mine !== real ? ` pull-${view}` : ""}`}
                style={{ top: `calc(var(--li-row) * ${at})` }}
              >
                <span className="li-rb" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span className="n">{pad(at + 1)}</span>
                <span className="m">{item.name}</span>
                <span className="y">{formatValue(item.value, list.format)}</span>
                {out ? <span className="tag">{view === "correct" ? `You put ${pad(mine + 1)}` : `Moves to ${pad(real + 1)}`}</span> : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
