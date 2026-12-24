/** The faces a parent or a child can pick from. src/lib/dicebear.ts draws them. */
export const FACE_SEEDS = [
  "pixel-panda", "robo-zap", "cyber-bolt", "neon-frog", "turbo-bear", "glitch-fox",
  "spark-owl", "disco-bot", "mega-sloth", "ultra-cat", "hyper-dog", "chill-dino",
];

export const FACE_STYLES = [
  { value: "thumbs", label: "Thumbs" },
  { value: "bottts-neutral", label: "Robots" },
  { value: "big-smile", label: "People" },
  { value: "pixel-art", label: "Pixels" },
];

export type Face = { iconSeed: string; iconStyle: string };
