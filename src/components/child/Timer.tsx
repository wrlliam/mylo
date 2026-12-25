"use client";

import { PauseIcon, PlayIcon } from "@radix-ui/react-icons";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { chime, speak } from "@/lib/play";
import { SYMBOLS, type Screen } from "@/lib/screen";
import type { KidChore } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Point, key, kidButton } from "./blocks";

const RING = { cx: 60, cy: 60, r: 50, fill: "none", strokeWidth: 12 };
/** How long one second takes to pass on the dial, so it glides instead of jumping. */
const GLIDE = "duration-1000 ease-linear";

/** Something to read along the way. */
function word(left: number, total: number, running: boolean) {
  if (left === 0) return "Time is up";
  if (!running) return left < total ? "Paused" : "Ready when you are";
  if (left <= 10) return "Nearly there";
  return left <= total / 2 ? "Past halfway" : "Off you go";
}

const BURST = Array.from({ length: 8 }, (_, i) => (i + 0.5) / 8);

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
  const quiet = "border-2 border-(--kid-line)";
  return (
    <div className="grid grid-cols-1 justify-items-center gap-5">
      <div className="relative aspect-square w-60 max-w-full">
        {/* What has passed is wiped off the ring, clockwise from the top. */}
        <svg viewBox="0 0 120 120" aria-hidden className="size-full -rotate-90">
          <circle {...RING} stroke={over ? SYMBOLS[screen.symbol].colour : "var(--kid-accent)"} className="transition-[stroke] duration-500" />
          {!over && (
            <circle
              {...RING}
              stroke="var(--kid-edge)"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - passed}
              className={cn("transition-[stroke-dashoffset]", GLIDE)}
            />
          )}
        </svg>
        {/* The hand: a point that goes round once and is back at the top when time is up. No width, so its corners never stick out. */}
        <span aria-hidden className={cn("absolute inset-y-0 left-1/2 w-0 transition-transform", GLIDE)} style={{ transform: `rotate(${passed}turn)` }}>
          <span className="absolute top-0 left-0 grid aspect-square h-1/6 -translate-x-1/2 place-items-center rounded-full bg-(--kid-bg)">
            <span className={cn("transition-transform", GLIDE)} style={{ transform: `rotate(${-passed}turn)` }}>
              <Point className="size-7" />
            </span>
          </span>
        </span>
        {over &&
          !calm &&
          BURST.map((turn) => (
            <span key={turn} aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-0" style={{ transform: `rotate(${turn}turn)` }}>
              <motion.span
                className="absolute top-0 -left-3"
                initial={{ y: 0, scale: 0.4, opacity: 1 }}
                animate={{ y: -26, scale: 1, opacity: [1, 1, 0] }}
                transition={{ duration: 1.1, ease: "easeOut" }}
              >
                <Point className="size-6" />
              </motion.span>
            </span>
          ))}
        <span className="absolute inset-0 grid place-content-center justify-items-center gap-2">
          <motion.span
            aria-hidden
            className="text-[52px] leading-none"
            animate={calm ? {} : over ? { scale: [1, 1.35, 1] } : running ? { rotate: [-10, 10, -10], y: [0, -4, 0] } : { rotate: 0, y: 0 }}
            transition={{ duration: over ? 0.5 : 0.9, repeat: running ? Infinity : 0, ease: "easeInOut" }}
          >
            {chore.icon || <Point className="size-12" />}
          </motion.span>
          <span role="timer" className="text-[40px] leading-10 font-semibold tabular-nums">
            {clock(left)}
          </span>
        </span>
      </div>
      <p role="status" className="text-[17px] font-medium">
        {word(left, total, running)}
      </p>
      <div className="flex w-full gap-2">
        {!over && (
          <button
            type="button"
            onClick={() => {
              if (sounds) chime([running ? 392 : 523]); // also lets the browser play the tune at the end
              setEndsAt(running ? null : Date.now() + left * 1000);
            }}
            className={cn(kidButton, "flex-1 px-3 whitespace-nowrap", running ? cn(quiet, "bg-transparent text-(--kid-ink)") : key)}
          >
            {running ? <PauseIcon aria-hidden className="size-5" /> : <PlayIcon aria-hidden className="size-5" />}
            {running ? "Pause" : left < total ? "Carry on" : "Start"}
          </button>
        )}
        {/* Only stands out once the time is up, so it does not tempt them to stop early. */}
        <button
          type="button"
          disabled={busy}
          onClick={onDone}
          className={cn(kidButton, "flex-1 px-3 whitespace-nowrap", over ? key : cn(quiet, "bg-transparent text-(--kid-ink)"))}
        >
          Done it
        </button>
      </div>
    </div>
  );
}
