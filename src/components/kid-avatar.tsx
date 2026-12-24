import { cn } from "@/lib/utils";

export type AvatarOf = { name: string; iconSeed: string; iconStyle: string };

export function KidAvatar({ child, className }: { child: AvatarOf; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- generated SVG, nothing to optimise
    <img
      src={`/api/avatar?seed=${encodeURIComponent(child.iconSeed)}&style=${encodeURIComponent(child.iconStyle)}`}
      alt=""
      title={child.name}
      className={cn("size-8 shrink-0 rounded-lg", className)}
    />
  );
}
