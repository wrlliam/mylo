import { createAvatar, type Style } from "@dicebear/core";
import { bigSmile, botttsNeutral, pixelArtNeutral, thumbs } from "@dicebear/collection";

const STYLES: Record<string, Style<object>> = {
  "bottts-neutral": botttsNeutral,
  thumbs,
  "big-smile": bigSmile,
  "pixel-art": pixelArtNeutral,
};

export const generateAvatarSvg = (seed: string, style = "") =>
  createAvatar(STYLES[style] ?? botttsNeutral, { seed }).toString();
