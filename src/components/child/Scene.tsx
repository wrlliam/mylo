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

function Pine({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x - 5} ${y}h10v16h-10z`} fill="#7b4a2b" />
      <path d={`M${x} ${y - 92}l22 36h-10l18 28h-12l16 28h-68l16-28h-12l18-28h-10z`} fill="#2f7a5b" />
      <path d={`M${x} ${y - 92}l13 21q-6 6-13 0-7 6-13 0z`} fill="#ffffff" />
    </g>
  );
}

/**
 * Drawn back to front: far things, the land, near things, then a hill in the page's own colour, so the
 * picture runs into the page instead of stopping at an edge. Land stretches with the screen, things do not.
 */
type Layers = { far: (poke?: () => void) => ReactNode; land: ReactNode; near: (poke?: () => void) => ReactNode };

const STARS = [[4, 104], [15, 82], [27, 118], [38, 88], [49, 96], [57, 120], [68, 84]];

const SNOW = [[6, 92], [17, 116], [30, 84], [43, 110], [54, 80], [63, 118], [74, 60], [86, 88], [95, 50]];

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
  dinosaurs: {
    far: (poke) => (
      <Poke onPoke={poke}>
        <circle cx="146" cy="60" r="9" fill="#d9cdb4" />
        <circle cx="162" cy="68" r="12" fill="#d9cdb4" />
        <path d="M70 176l58-88h44l58 88z" fill="#8a5a44" />
        <path d="M128 88h44l12 18-10 14-9-12-11 26-10-24-12 16-12-22z" fill="#e2572b" />
      </Poke>
    ),
    land: (
      <>
        <path d="M0 158C180 128 340 140 520 154S840 156 1000 138V232H0z" fill="#b7c77a" />
        <path d="M0 188C160 158 330 166 500 180S820 188 1000 166V232H0z" fill="#8fae5a" />
      </>
    ),
    near: (poke) => (
      <>
        <Poke onPoke={poke}>
          <path d="M210 220q6-44-2-84l8-2q12 42 8 86z" fill="#7b4a2b" />
          <path d="M212 136q-30-20-46 8 24-8 46-8zM212 136q-12-30-42-24 26 6 42 24zM212 136q8-32 40-26-28 6-40 26zM212 136q30-16 44 12-22-12-44-12z" fill="#4c9148" />
        </Poke>
        <Poke onPoke={poke}>
          <path
            d="M268 208q-4-30 20-38 14-5 22-22 5-14 4-34-1-18 16-20 20-2 24 12 1 8-8 8l-14 1q2 34-2 52 0 26-8 41h-12v-18q-12 4-20 0v18z"
            fill="#4a8f8a"
          />
          <path d="M272 196q-14 14-34 8 20 0 30-24z" fill="#4a8f8a" />
          <circle cx="334" cy="103" r="2.5" fill="#171717" />
          <circle cx="290" cy="184" r="4" fill="#3a7571" />
          <circle cx="304" cy="176" r="3" fill="#3a7571" />
          <circle cx="306" cy="188" r="3.5" fill="#3a7571" />
        </Poke>
      </>
    ),
  },
  castle: {
    far: (poke) => (
      <>
        <Poke onPoke={poke}>
          <path d="M44 112a12 12 0 0 1 2-24 19 19 0 0 1 36-4 15 15 0 0 1 17 28z" fill="#ffffff" />
        </Poke>
        <Poke onPoke={poke}>
          <path d="M168 200v-72h10v8h10v-8h10v8h10v-8h10v8h10v-8h10v72z" fill="#b9a4e3" />
          <path d="M136 200v-88h34v88zM236 200v-88h34v88z" fill="#a48bd6" />
          <path d="M130 112l23-42 23 42zM230 112l23-42 23 42z" fill="#cf2e2a" />
          <path d="M153 70v-16l16 6-16 6zM253 70v-16l16 6-16 6z" fill="#fdb827" />
          <path d="M147 134a6 6 0 0 1 12 0v12h-12zM247 134a6 6 0 0 1 12 0v12h-12z" fill="#5b3f94" />
        </Poke>
      </>
    ),
    land: (
      <>
        <path d="M0 160C180 134 340 146 520 158S840 160 1000 144V232H0z" fill="#a9d18a" />
        <path d="M0 190C160 162 330 170 500 184S820 190 1000 170V232H0z" fill="#79b765" />
      </>
    ),
    near: (poke) => (
      <>
        <Poke onPoke={poke}>
          <path d="M296 176h16v42h-16z" fill="#fff3df" />
          <path d="M272 180q4-34 32-34t32 34q-32 10-64 0z" fill="#cf2e2a" />
          <circle cx="290" cy="166" r="5" fill="#ffffff" />
          <circle cx="308" cy="158" r="5" fill="#ffffff" />
          <circle cx="320" cy="172" r="4" fill="#ffffff" />
        </Poke>
        <Poke onPoke={poke}>
          <Flower x={236} y={184} petal="#ffffff" />
        </Poke>
        <Poke onPoke={poke}>
          <Flower x={348} y={188} petal="#fdb827" />
        </Poke>
      </>
    ),
  },
  snow: {
    far: (poke) => (
      <Poke onPoke={poke}>
        <path d="M40 180l70-104 40 56 30-38 66 86z" fill="#8fb0c9" />
        <path d="M110 76l22 32-12 8-10-8-10 10-12-9zM180 94l19 25-10 6-9-8-10 7-5-9z" fill="#ffffff" />
      </Poke>
    ),
    land: (
      <>
        <path d="M0 156C180 126 340 138 520 154S840 156 1000 136V232H0z" fill="#ffffff" />
        <path d="M0 188C160 160 330 168 500 182S820 188 1000 168V232H0z" fill="#eaf4fa" />
      </>
    ),
    near: (poke) => (
      <>
        <Poke onPoke={poke}>
          <Pine x={222} y={202} />
        </Poke>
        <Poke onPoke={poke}>
          <circle cx="306" cy="194" r="25" fill="#ffffff" stroke="#c3d8e6" strokeWidth="2" />
          <circle cx="306" cy="156" r="18" fill="#ffffff" stroke="#c3d8e6" strokeWidth="2" />
          <path d="M291 142h30v-5h-6v-19h-18v19h-6z" fill="#23324a" />
          <path d="M290 168q16 9 32 0v7q-4 2-8 3v16h-8v-15q-9 0-16-4z" fill="#cf2e2a" />
          <circle cx="300" cy="153" r="2.2" fill="#171717" />
          <circle cx="312" cy="153" r="2.2" fill="#171717" />
          <path d="M305 158l-14 4 14 1z" fill="#f59324" />
        </Poke>
      </>
    ),
  },
};

/** `small` is for a card to pick it from: everything shows, in the same proportions. */
export function Scene({ scene, small, onPoke }: { scene: Screen["scene"]; small?: boolean; onPoke?: () => void }) {
  if (scene === "none") return null;
  const { far, land, near } = SCENES[scene];
  const things = small ? "absolute inset-0 size-full" : "absolute inset-y-0 right-5 h-full w-[calc(100%-40px)] max-w-5xl @5xl:right-[calc(50%-492px)]";
  return (
    <div aria-hidden className="absolute inset-0 touch-manipulation overflow-hidden [&_svg]:pointer-events-none">
      {scene === "snow" && (
        <svg className="absolute inset-0 size-full">
          {SNOW.map(([x, y]) => (
            <circle key={x} cx={`${x}%`} cy={y} r={x % 2 ? 3 : 4.5} fill="#ffffff" />
          ))}
        </svg>
      )}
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
      <svg viewBox="0 0 360 232" preserveAspectRatio="xMaxYMax meet" className={cn(things, !small && "@max-md:hidden") /* the buddy's speech bubble needs the room on a phone */}>
        {near(onPoke)}
      </svg>
      <svg viewBox="0 0 1000 232" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M0 212C220 196 420 200 620 210S880 212 1000 204V233H0z" fill="var(--kid-bg)" />
      </svg>
    </div>
  );
}
