"use client";

import type { CSSProperties, ReactNode } from "react";
import { KidAvatar, type AvatarOf } from "@/components/kid-avatar";
import { FACE_SEEDS, FACE_STYLES, type Face } from "@/lib/faces";
import { LOOKS, LOOK_KEYS, SYMBOLS, inkOn, type Look, type Screen } from "@/lib/screen";
import { cn } from "@/lib/utils";
import { FONT, Heading, Point, card } from "./blocks";
import { Scene } from "./Scene";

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
  onLook,
  onFace,
}: {
  child: AvatarOf;
  screen: Screen;
  onLook: (look: Look) => void;
  onFace: (face: Face) => void;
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
