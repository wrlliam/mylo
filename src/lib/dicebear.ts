import { createAvatar } from "@dicebear/core";
import { botttsNeutral } from "@dicebear/collection";

export const ICON_SEED_PRESETS = [
  "pixel-panda",
  "robo-zap",
  "cyber-bolt",
  "neon-frog",
  "turbo-bear",
  "glitch-fox",
  "spark-owl",
  "disco-bot",
  "mega-sloth",
  "ultra-cat",
  "hyper-dog",
  "chill-dino",
];

export function generateAvatarSvg(seed: string, size = 128): string {
  const avatar = createAvatar(botttsNeutral, {
    seed,
    size,
  });
  return avatar.toString();
}

export function generateAvatarDataUri(seed: string, size = 128): string {
  const svg = generateAvatarSvg(seed, size);
  const base64 = Buffer.from(svg).toString("base64");
  return `data:image/svg+xml;base64,${base64}`;
}
