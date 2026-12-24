"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { chime, speak } from "@/lib/play";
import type { Screen } from "@/lib/screen";
import type { KidChore } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Point, key, kidButton } from "./blocks";

const RADIUS = 46;
/** A point sits on every quarter of the ring and fills when its time has passed. */
const QUARTERS = ["top-1/2 right-0 translate-x-1/2 -translate-y-1/2", "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2", "top-1/2 left-0 -translate-x-1/2 -translate-y-1/2", "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2"];

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A countdown for one chore. It helps, it does not hold them back: they can say they are done at any time. */
export function Timer({ chore, screen, busy, onDone }: { chore: KidChore; screen: Screen; busy: boolean; onDone: () => void }) {
  const total = chore.timerMinutes! * 60;
  const [left, setLeft] = useState(total);
  const [endsAt, setEndsAt] = useState<number | null>(null); // null while it stands still
  const calm = useReducedMotion();
  const running = endsAt !== null;
  const { sounds, readAloud } = screen;

  useEffect(() => {
    if (endsAt === null) return;
    // Counted from the clock, so it stays right when the browser slows a hidden tab down.
    const timer = setInterval(() => {
      const now = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(now);
      if (now > 0) return;
      setEndsAt(null);
      if (sounds) chime([523, 659, 784, 1047]);
      if (readAloud) speak("Time is up");
    }, 200);
    return () => clearInterval(timer);
  }, [endsAt, sounds, readAloud]);

  // Keeps the screen on while it runs. Where that is not possible it just goes dark as usual.
  useEffect(() => {
    if (!running || !("wakeLock" in navigator)) return;
    const lock = navigator.wakeLock.request("screen").catch(() => null);
    return () => void lock.then((l) => l?.release());
  }, [running]);

  const over = left === 0;
  const passed = 1 - left / total;
  return (
    <div className="grid justify-items-center gap-6">
      <div className="relative mt-2 size-44">
        <svg viewBox="0 0 100 100" aria-hidden className="size-full -rotate-90">
          <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="var(--kid-edge)" strokeWidth="7" />
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="var(--kid-accent)"
            strokeWidth="7"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={passed}
            strokeLinecap={over ? "butt" : "round"}
            className="transition-[stroke-dashoffset] duration-1000 ease-linear"
          />
        </svg>
        {QUARTERS.map((place, i) => (
          <span key={place} className={cn("absolute grid size-9 place-items-center rounded-full bg-(--kid-bg)", place)}>
            <Point outline={passed < (i + 1) / 4} className="size-6" />
          </span>
        ))}
        <span className="absolute inset-0 grid place-content-center justify-items-center gap-1">
          <motion.span
            aria-hidden
            className="text-[48px] leading-none"
            animate={calm ? {} : over ? { scale: [1, 1.35, 1] } : running ? { rotate: [-10, 10, -10], y: [0, -4, 0] } : { rotate: 0, y: 0 }}
            transition={{ duration: over ? 0.5 : 0.9, repeat: running ? Infinity : 0, ease: "easeInOut" }}
          >
            {chore.icon || <Point className="size-11" />}
          </motion.span>
          <span role="timer" className="text-[24px] leading-7 font-semibold tabular-nums">
            {clock(left)}
          </span>
        </span>
      </div>
      <p role="status" className="sr-only">
        {over && "Time is up"}
      </p>
      <div className="flex w-full gap-2">
        {!over && (
          <button
            type="button"
            onClick={() => {
              if (sounds) chime([running ? 392 : 523]); // also lets the browser play the tune at the end
              setEndsAt(running ? null : Date.now() + left * 1000);
            }}
            className={cn(kidButton, key, "flex-1")}
          >
            {running ? "Pause" : left < total ? "Carry on" : "Start"}
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={onDone}
          className={over ? cn(kidButton, key, "flex-1") : "h-12 rounded-2xl border-2 border-(--kid-line) px-4 font-medium"}
        >
          Done it
        </button>
      </div>
    </div>
  );
}
