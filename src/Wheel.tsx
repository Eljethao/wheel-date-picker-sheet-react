"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

/** Row height in px; `style.css`'s `--wdp-row` must match. */
export const ROW = 44;

/** How long scrolling must pause before the centred row is taken. */
const SETTLE_MS = 120;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type WheelProps = {
  count: number;
  /** Index of the selected row. */
  selected: number;
  label: (index: number) => string;
  onChange: (index: number) => void;
  /** Read out by screen readers ("Day", "Month"…). */
  ariaLabel: string;
  /** The rows Home and End go to: the first and the last unless given (the
   * month wheel's are the selected year's January and December). */
  home?: number;
  end?: number;
};

/** A move to a row the parent set, and whether it scrolls smoothly. */
type Move = { top: number; smooth: boolean };

/**
 * One scroll wheel: the centred row is the selection. Scroll it (it snaps
 * to a row), tap a row, or focus it and use the arrow keys, Page Up/Down,
 * Home and End.
 */
export function Wheel({ count, selected, label, onChange, ariaLabel, home = 0, end }: WheelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const settle = useRef<number | undefined>(undefined);
  // The user is scrolling (a row is committed once it settles).
  const scrolling = useRef(false);
  const placed = useRef(false);
  // A move the parent asked for, until it arrives or the user takes over:
  // its scroll events aren't the user's picks. Taken for the user's, a
  // second change made while it ran (a year key pressed twice, moving the
  // month wheel twelve rows each time) was undone when it settled.
  const moving = useRef<Move | null>(null);
  // The row under the band while scrolling, before it is committed.
  const [live, setLive] = useState(selected);
  const last = count - 1;
  const at = (i: number) => Math.min(Math.max(i, 0), last);

  // Follow the selection: on opening (instantly), and when the parent
  // changes it — a clamped day (31 → 30), "Today", a key press, the year
  // wheel following the month wheel into the next year, the month wheel
  // moving twelve rows with the year. Far (more than 6 rows), instantly.
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const target = at(selected) * ROW;
    setLive(at(selected));
    const opening = !placed.current;
    placed.current = true;
    if (scrolling.current || Math.abs(el.scrollTop - target) < 1) return;
    const instant = opening || Math.abs(el.scrollTop - target) > 6 * ROW || typeof el.scrollTo !== "function";
    moving.current = { top: target, smooth: !instant };
    if (instant) el.scrollTop = target;
    else el.scrollTo({ top: target, behavior: "smooth" });
  }, [selected, count]);

  useEffect(() => () => window.clearTimeout(settle.current), []);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const move = moving.current;
    if (move) {
      const arrived = Math.abs(el.scrollTop - move.top) < 1;
      // On its way, or there: the parent's move, not the user's.
      if (arrived || move.smooth) {
        setLive(at(Math.round(el.scrollTop / ROW)));
        if (arrived) moving.current = null;
        return;
      }
      // An instant move's one event is past: this is the user scrolling.
      moving.current = null;
    }
    scrolling.current = true;
    setLive(at(Math.round(el.scrollTop / ROW)));
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      scrolling.current = false;
      const i = at(Math.round(el.scrollTop / ROW));
      if (i !== selected) onChange(i);
    }, SETTLE_MS);
  };

  // The user takes over from a move the parent asked for.
  const takeOver = () => {
    moving.current = null;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 };
    let next: number | undefined;
    if (e.key in step) next = at(selected + step[e.key]!);
    else if (e.key === "Home") next = at(home);
    else if (e.key === "End") next = at(end ?? last);
    if (next === undefined) return takeOver();
    e.preventDefault();
    if (next !== selected) onChange(next);
  };

  return (
    <div
      ref={ref}
      className="wdp-wheel"
      role="spinbutton"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={selected}
      aria-valuetext={label(at(selected))}
      onScroll={onScroll}
      onKeyDown={onKeyDown}
      onWheel={takeOver}
      onTouchStart={takeOver}
      onPointerDown={takeOver}
    >
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className={i === live ? "wdp-row wdp-row-selected" : "wdp-row"}
          aria-hidden="true"
          onClick={() => i !== selected && onChange(i)}
        >
          {label(i)}
        </div>
      ))}
    </div>
  );
}
