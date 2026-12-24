"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { Screen } from "@/lib/screen";
import { cn } from "@/lib/utils";

/** A thing in the picture that hops when a child taps it. */
function Poke({ children, onPoke }: { children: ReactNode; onPoke?: () => void }) {
  return (
    <motion.g
      whileTap={{ y: -14, rotate: 6 }}
      transition={{ type: "spring", stiffness: 500, damping: 14 }}
      onTap={onPoke}
      style={{ cursor: "pointer", pointerEvents: "auto", transformBox: "fill-box", transformOrigin: "50% 100%" }}
    >
      {children}
    </motion.g>
  );
}

function Flower({ x, y, petal }: { x: number; y: number; petal: string }) {
  return (
    <g>
      <path d={`M${x} ${y}V224`} stroke="#3c7a3f" strokeWidth="4" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={x} cy={y - 8} r="7" fill={petal} transform={`rotate(${a} ${x} ${y})`} />
      ))}
      <circle cx={x} cy={y} r="5.5" fill="#fdb827" />
    </g>
  );
}

function Fish({ x, y, body, fin }: { x: number; y: number; body: string; fin: string }) {
  return (
    <g>
      <path d={`M${x + 18} ${y}l15-11v22z`} fill={fin} />
      <ellipse cx={x} cy={y} rx="22" ry="13" fill={body} />
      <circle cx={x - 10} cy={y - 3} r="2.5" fill="#171717" />
    </g>
  );
}

/**
 * Drawn back to front: far things, the land, near things, then a hill in the page's own colour, so the
 * picture runs into the page instead of stopping at an edge. Land stretches with the screen, things do not.
 */
type Layers = { far: (poke?: () => void) => ReactNode; land: ReactNode; near: (poke?: () => void) => ReactNode };

const STARS = [[4, 104], [15, 82], [27, 118], [38, 88], [49, 96], [57, 120], [68, 84]];

const SCENES: Record<Exclude<Screen["scene"], "none">, Layers> = {
  meadow: {
    far: (poke) => (
      <>
        <Poke onPoke={poke}>
          <circle cx="196" cy="122" r="36" fill="#fdb827" />
        </Poke>
        <Poke onPoke={poke}>
          <path d="M64 104a15 15 0 0 1 3-30 23 23 0 0 1 44-5 18 18 0 0 1 21 35z" fill="#ffffff" />
        </Poke>
      </>
    ),
    land: (
      <>
        <path d="M0 150C180 104 340 116 520 142S840 150 1000 122V232H0z" fill="#a9d18a" />
        <path d="M0 186C160 150 330 158 500 176S820 186 1000 160V232H0z" fill="#79b765" />
      </>
    ),
    near: (poke) => (
      <>
        <Poke onPoke={poke}>
          <path d="M304 150h12v70h-12z" fill="#7b4a2b" />
          <circle cx="310" cy="124" r="34" fill="#4c9148" />
          <circle cx="286" cy="142" r="20" fill="#4c9148" />
          <circle cx="336" cy="140" r="18" fill="#4c9148" />
        </Poke>
        <Poke onPoke={poke}>
          <Flower x={176} y={172} petal="#ffffff" />
        </Poke>
        <Poke onPoke={poke}>
          <Flower x={222} y={180} petal="#f0787c" />
        </Poke>
        <Poke onPoke={poke}>
          <Flower x={262} y={170} petal="#b9a4e3" />
        </Poke>
      </>
    ),
  },
  ocean: {
    far: (poke) => (
      <>
        <Poke onPoke={poke}>
          <circle cx="150" cy="112" r="30" fill="#fdb827" />
        </Poke>
        <Poke onPoke={poke}>
          <path d="M282 76v52" stroke="#7b4a2b" strokeWidth="5" />
          <path d="M287 76l38 42h-38z" fill="#cf2e2a" />
          <path d="M276 86l-26 32h26z" fill="#ffffff" />
          <path d="M234 126h100l-16 30h-68z" fill="#7b4a2b" />
        </Poke>
      </>
    ),
    land: (
      <path
        d="M0 142q31-14 62.5 0t62.5 0 62.5 0 62.5 0 62.5 0 62.5 0 62.5 0 62.5 0 62.5 0 62.5 0 62.5 0 62.5 0 62.5 0 62.5 0 62.5 0 62.5 0V232H0z"
        fill="#4fa3c9"
      />
    ),
    near: (poke) => (
      <>
        <Poke onPoke={poke}>
          <Fish x={210} y={178} body="#fdb827" fin="#e08a1e" />
        </Poke>
        <Poke onPoke={poke}>
          <Fish x={306} y={184} body="#f0787c" fin="#cf4a50" />
        </Poke>
      </>
    ),
  },
  space: {
    far: (poke) => (
      <Poke onPoke={poke}>
        <circle cx="164" cy="112" r="28" fill="#f0787c" />
        <ellipse cx="164" cy="114" rx="48" ry="9" fill="none" stroke="#ffd9a0" strokeWidth="6" />
        <path d="M136 112a28 28 0 0 1 56 0z" fill="#f0787c" />
      </Poke>
    ),
    land: (
      <>
        <path d="M0 172C200 136 380 150 560 168S860 176 1000 152V232H0z" fill="#3a4180" />
        <path d="M620 186q40-8 80 0-40 9-80 0zM860 178q26-6 52 0-26 7-52 0z" fill="#2d3368" />
      </>
    ),
    near: (poke) => (
      <Poke onPoke={poke}>
        <path d="M276 172l-18 40 24-8zM316 172l18 40-24-8z" fill="#cf2e2a" />
        <path d="M296 80c24 24 30 66 18 124h-36c-12-58-6-100 18-124z" fill="#ffffff" />
        <path d="M296 80c9 9 15 20 19 33h-38c4-13 10-24 19-33z" fill="#cf2e2a" />
        <circle cx="296" cy="140" r="11" fill="#5fb0d3" stroke="#c9d3e6" strokeWidth="4" />
      </Poke>
    ),
  },
};

export function Scene({ scene, onPoke }: { scene: Screen["scene"]; onPoke?: () => void }) {
  if (scene === "none") return null;
  const { far, land, near } = SCENES[scene];
  const things = "absolute inset-y-0 right-5 h-full w-[calc(100%-40px)] max-w-5xl @5xl:right-[calc(50%-492px)]";
  return (
    <div aria-hidden className="absolute inset-0 touch-manipulation overflow-hidden [&_svg]:pointer-events-none">
      {scene === "space" && (
        <svg className="absolute inset-0 size-full">
          {STARS.map(([x, y]) => (
            <svg key={x} x={`${x}%`} y={y} overflow="visible">
              <path d="M0-7q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7z" fill="#fdb827" />
            </svg>
          ))}
        </svg>
      )}
      <svg viewBox="0 0 360 232" preserveAspectRatio="xMaxYMax meet" className={things}>
        {far(onPoke)}
      </svg>
      <svg viewBox="0 0 1000 232" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {land}
      </svg>
      <svg viewBox="0 0 360 232" preserveAspectRatio="xMaxYMax meet" className={cn(things, "@max-md:hidden") /* the buddy's speech bubble needs the room on a phone */}>
        {near(onPoke)}
      </svg>
      <svg viewBox="0 0 1000 232" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M0 212C220 196 420 200 620 210S880 212 1000 204V233H0z" fill="var(--kid-bg)" />
      </svg>
    </div>
  );
}
