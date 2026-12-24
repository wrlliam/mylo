"use client";

import type { CSSProperties, ReactNode } from "react";
import { KidAvatar } from "@/components/kid-avatar";
import type { Stats } from "@/lib/badges";
import { WEAR, wearing, type Outfit, type WearKind } from "@/lib/buddy";
import { FACE_SEEDS, FACE_STYLES, type Face } from "@/lib/faces";
import { LOOKS, LOOK_KEYS, SYMBOLS, inkOn, type Look, type Screen } from "@/lib/screen";
import { cn } from "@/lib/utils";
import { FONT, Heading, Point, card, type Kid } from "./blocks";
import { Scene } from "./Scene";
import { Wear } from "./Wear";

const FONT_NAMES = { round: "Round", clean: "Plain", mono: "Code" };

/** One thing to pick, with a ring around the one they have. */
function Pick({ on, label, onPick, className, style, children }: {
  on: boolean;
  label: string;
  onPick: () => void;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={onPick}
      style={style}
      className={cn(card, on ? "ring-4 ring-(--kid-accent)" : "hover:ring-2 hover:ring-(--kid-line)", className)}
    >
      {children}
    </button>
  );
}

/** The child's own page. A tap changes the whole screen at once, there is nothing to save. */
export function MyLook({
  child,
  screen,
  stats,
  onLook,
  onFace,
  onWear,
}: {
  child: Kid;
  screen: Screen;
  stats?: Stats;
  onLook: (look: Look) => void;
  onFace: (face: Face) => void;
  onWear?: (outfit: Partial<Outfit>) => void;
}) {
  const change = (part: Partial<Look>) =>
    onLook({ ...(Object.fromEntries(LOOK_KEYS.map((k) => [k, screen[k]])) as Look), ...part });

  // Faces made before there was a list are not on it.
  const seed = FACE_SEEDS.includes(child.iconSeed) ? child.iconSeed : FACE_SEEDS[0];

  return (
    <div className="grid gap-8">
      <section aria-label="Colours">
        <Heading title="Colours" />
        <ul className="grid grid-cols-2 gap-3 @xl:grid-cols-3 @4xl:grid-cols-4">
          {LOOKS.map(({ name, ...look }) => (
            <li key={name}>
              <Pick
                on={look.background === screen.background && look.scene === screen.scene}
                label={name}
                onPick={() => change(look)}
                className="relative block h-28 w-full overflow-hidden p-0 text-left"
                style={{ background: look.background, color: inkOn(look.background), "--kid-bg": look.background } as CSSProperties}
              >
                <Scene scene={look.scene} small />
                <span className="absolute top-2.5 left-3.5 font-semibold">{name}</span>
                {look.scene === "none" && (
                  <span className="absolute right-3 bottom-3 size-9 rounded-full" style={{ background: look.accent }} />
                )}
              </Pick>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Face">
        <Heading title="Face" />
        <div className="mb-3 grid grid-cols-4 gap-2">
          {FACE_STYLES.map((s) => (
            <Pick
              key={s.value}
              on={s.value === child.iconStyle}
              label={s.label}
              onPick={() => onFace({ iconSeed: seed, iconStyle: s.value })}
              className="h-12 rounded-2xl text-[15px] font-medium"
            >
              {s.label}
            </Pick>
          ))}
        </div>
        <ul className="grid grid-cols-4 gap-2 @xl:grid-cols-6">
          {FACE_SEEDS.map((face, i) => (
            <li key={face}>
              <Pick
                on={face === child.iconSeed}
                label={`Face ${i + 1}`}
                onPick={() => onFace({ iconSeed: face, iconStyle: child.iconStyle })}
                className="grid w-full p-2"
              >
                <KidAvatar child={{ name: "", iconSeed: face, iconStyle: child.iconStyle }} className="aspect-square h-auto w-full rounded-2xl" />
              </Pick>
            </li>
          ))}
        </ul>
      </section>

      {stats && onWear && screen.buddyGrows && screen.blocks.includes("buddy") && (
        <div className="grid gap-8 @4xl:grid-cols-2">
          <Wardrobe title="Hat" kind="hat" column="buddyHat" child={child} chores={stats.chores} onWear={onWear} />
          <Wardrobe title="Something to hold" kind="item" column="buddyItem" child={child} chores={stats.chores} onWear={onWear} />
        </div>
      )}

      <div className="grid gap-8 @4xl:grid-cols-2">
        <section aria-label={`What ${screen.currency} look like`}>
          <Heading title={`What ${screen.currency} look like`} />
          <div className="grid grid-cols-3 gap-2 @xl:grid-cols-6 @4xl:grid-cols-3">
            {(Object.keys(SYMBOLS) as Screen["symbol"][]).map((id) => (
              <Pick key={id} on={id === screen.symbol} label={SYMBOLS[id].name} onPick={() => change({ symbol: id })} className="grid h-20 place-items-center">
                <Point symbol={id} className="size-10" />
              </Pick>
            ))}
          </div>
        </section>
        <section aria-label="Letters">
          <Heading title="Letters" />
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(FONT) as Screen["font"][]).map((font) => (
              <Pick
                key={font}
                on={font === screen.font}
                label={`${FONT_NAMES[font]} letters`}
                onPick={() => change({ font })}
                className={cn("h-20 text-[30px] font-semibold", FONT[font])}
              >
                Aa
              </Pick>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/** What the buddy can put on, and what it still has to earn. */
function Wardrobe({ title, kind, column, child, chores, onWear }: {
  title: string;
  kind: WearKind;
  column: keyof Outfit;
  child: Kid;
  chores: number;
  onWear: (outfit: Partial<Outfit>) => void;
}) {
  const on = wearing(chores, { buddyHat: child.buddyHat ?? null, buddyItem: child.buddyItem ?? null })[kind];
  return (
    <section aria-label={title}>
      <Heading title={title} />
      <div className="grid grid-cols-3 gap-2 @xl:grid-cols-5 @4xl:grid-cols-3">
        <Pick on={on === null} label="Nothing" onPick={() => onWear({ [column]: "none" })} className="h-24 text-[15px] font-medium">
          Nothing
        </Pick>
        {WEAR.filter((w) => w.kind === kind).map((w) =>
          chores >= w.chores ? (
            <Pick key={w.id} on={on === w.id} label={w.name} onPick={() => onWear({ [column]: w.id })} className="grid h-24 place-items-center">
              <Wear id={w.id} className="h-16" />
            </Pick>
          ) : (
            <div key={w.id} className={cn(card, "grid h-24 place-content-center justify-items-center gap-1.5")}>
              <Wear id={w.id} className="h-10 opacity-40 grayscale" />
              <span className="text-[13px] leading-4 text-(--kid-soft)">
                <span className="sr-only">{w.name}, </span>
                {w.chores - chores} to go
              </span>
            </div>
          )
        )}
      </div>
    </section>
  );
}
