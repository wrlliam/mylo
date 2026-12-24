import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/env";

export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

// No SVG: it can carry scripts and is served from our own origin.
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const FILE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp|gif)$/;

export const isPhotoType = (type: string) => type in EXTENSIONS;

/** Photos live at <UPLOAD_DIR>/<family id>/<uuid>.<ext> and are only served to that family. */
export async function savePhoto(familyId: string, type: string, bytes: Uint8Array): Promise<string> {
  const name = `${crypto.randomUUID()}.${EXTENSIONS[type]}`;
  const dir = path.join(/*turbopackIgnore: true*/ env.UPLOAD_DIR, familyId);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(/*turbopackIgnore: true*/ dir, name), bytes);
  return `/api/photos/${familyId}/${name}`;
}

export async function loadPhoto(familyId: string, name: string) {
  const ext = FILE_NAME.exec(name)?.[1];
  if (!ext) return null;
  const bytes = await readFile(path.join(/*turbopackIgnore: true*/ env.UPLOAD_DIR, familyId, name)).catch(() => null);
  const type = Object.keys(EXTENSIONS).find((t) => EXTENSIONS[t] === ext)!;
  return bytes && { bytes, type };
}

export function isFamilyPhotoUrl(familyId: string, url: string) {
  const name = url.split("/").pop()!;
  return FILE_NAME.test(name) && url === `/api/photos/${familyId}/${name}`;
}
