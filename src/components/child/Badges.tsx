import { BADGES, earnedBadges, type Stats } from "@/lib/badges";
import { cn } from "@/lib/utils";
import { Bar, Heading, Plate, card } from "./blocks";

/** Everything there is to collect. What they do not have yet is grey and shows how far they are. */
export function Badges({ stats, currency }: { stats: Stats; currency: string }) {
  const earned = earnedBadges(stats);
  return (
    <>
      <Heading title="Badges" aside={`${earned.length} of ${BADGES.length}`} />
      <ul className="grid grid-cols-2 gap-3 @xl:grid-cols-3 @4xl:grid-cols-4">
        {BADGES.map((badge, i) => {
          const have = earned.includes(badge);
          return (
            <li key={badge.id} className={cn(card, "flex flex-col p-2")}>
              <Plate icon={badge.icon} index={i} className={cn("h-24 w-full text-[52px]", !have && "opacity-45 grayscale")} />
              <div className="flex flex-1 flex-col justify-between gap-3 px-2 pt-3 pb-2">
                <div>
                  <h3 className="text-[17px] leading-[22px] font-semibold">{badge.name}</h3>
                  <p className="mt-0.5 text-[14px] leading-5 text-(--kid-soft)">{badge.hint.replace("{points}", currency)}</p>
                </div>
                {have ? (
                  <p className="text-[14px] leading-5 font-semibold">You have it</p>
                ) : (
                  <div className="grid gap-1.5">
                    <p className="text-[14px] leading-5 text-(--kid-soft) tabular-nums">
                      {stats[badge.of]} of {badge.need}
                    </p>
                    <Bar share={stats[badge.of] / badge.need} className="h-2" />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
