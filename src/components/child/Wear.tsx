import type { ReactNode } from "react";
import type { Wear as WearId } from "@/lib/buddy";
import { cn } from "@/lib/utils";

const YELLOW = "#fdb827";
const POINT = "M12 1c.7 6.4 3.9 10 11 11-7.1 1-10.3 4.6-11 11-.7-6.4-3.9-10-11-11 7.1-1 10.3-4.6 11-11Z";

/** Hats stand on the bottom edge of their box. Things to hold hang from a hand at the bottom left. */
const DRAWINGS: Record<WearId["id"], { box: string; art: ReactNode }> = {
  party: {
    box: "0 0 64 60",
    art: (
      <>
        <path d="M32 8 52 56q-20 6-40 0Z" fill="#ec5a68" />
        <path d="M25.500 23.500 40 28l3.300 8L22 32Z" fill={YELLOW} />
        <path d="m17.500 43 29.500 2 3 7.500q-18 4.500-35.700-1.600Z" fill="#5fb0d3" />
        <circle cx="32" cy="8" r="7" fill={YELLOW} />
      </>
    ),
  },
  cap: {
    box: "0 0 64 60",
    art: (
      <>
        <path d="M10 54V44a22 22 0 0 1 44 0v10Z" fill="#2f7ec2" />
        <path d="M32 22a22 22 0 0 1 22 22v10H40q2-18-8-32Z" fill="#25679f" />
        <path d="M8 50h50q6 0 6 5 0 3-4 3H12q-4 0-4-4Z" fill="#ec5a68" />
        <circle cx="32" cy="21" r="4" fill="#ec5a68" />
      </>
    ),
  },
  wizard: {
    box: "0 0 64 60",
    art: (
      <>
        <path d="M14 50Q26 34 28 12q8-9 18-6-8 3-7 9 3 20 12 35Z" fill="#6a3da3" />
        <path d="M17 45q15 6 31-.500l3 6.500H12Z" fill={YELLOW} />
        <ellipse cx="32" cy="53" rx="30" ry="6" fill="#54308a" />
        <path d={POINT} fill={YELLOW} transform="translate(27 24) scale(.55)" />
      </>
    ),
  },
  crown: {
    box: "0 0 64 60",
    art: (
      <>
        <path d="M8 22l13 13 11-20 11 20 13-13-5 34q-19 5-38 0Z" fill={YELLOW} />
        <path d="M12 47q20 5 40 0l-1.300 9q-19 5-37.400 0Z" fill="#eda312" />
        <circle cx="8" cy="21" r="4.500" fill="#ec5a68" />
        <circle cx="32" cy="14" r="5" fill="#36a3dc" />
        <circle cx="56" cy="21" r="4.500" fill="#ec5a68" />
      </>
    ),
  },
  balloon: {
    box: "0 0 40 88",
    art: (
      <>
        <path d="M22 44Q10 62 5 86" fill="none" stroke="var(--kid-ink, #171717)" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="23" cy="22" rx="16" ry="20" fill="#ec5a68" />
        <path d="m18 45 4.500-5 4.500 5Z" fill="#ec5a68" />
        <path d="M14 18q1-8 8-10" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  ball: {
    box: "0 48 40 40",
    art: (
      <>
        <circle cx="21" cy="69" r="18" fill="#ffffff" />
        <path d="m21 60 8.500 6.200-3.200 10H14.700l-3.200-10Z" fill="#171717" />
        <path
          d="M21 60v-9M29.500 66.200l9-3M26.300 76.200l5.500 7.500M14.700 76.200 9.200 83.700M11.500 66.200l-8.500-3"
          stroke="#171717"
          strokeWidth="2.500"
        />
        <circle cx="21" cy="69" r="17.500" fill="none" stroke="#171717" strokeWidth="1.500" />
      </>
    ),
  },
  wand: {
    box: "0 0 40 88",
    art: (
      <>
        <path d="M6 84 21 44" stroke="#7b4a2b" strokeWidth="5" strokeLinecap="round" />
        <path d={POINT} fill={YELLOW} transform="translate(8 17) scale(1.250)" />
        <circle cx="34" cy="13" r="2.500" fill="#36a3dc" />
        <circle cx="8" cy="19" r="2" fill="#ec5a68" />
      </>
    ),
  },
};

export function Wear({ id, className }: { id: WearId["id"]; className?: string }) {
  const { box, art } = DRAWINGS[id];
  return (
    <svg viewBox={box} aria-hidden className={cn("shrink-0", className)}>
      {art}
    </svg>
  );
}
