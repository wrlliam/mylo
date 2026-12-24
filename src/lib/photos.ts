import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { and, eq, isNotNull, ne } from "drizzle-orm";
import { env } from "@/env";
import { db } from "@/lib/db";
import { child, choreCompletion } from "@/lib/db/schema";

// The browser sends a photo as a JPEG of at most 1600 pixels, which is well under this.
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const MAX_WAITING = 60;
const HOUR = 60 * 60 * 1000;

// Older versions also kept the other types.
const FILE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp|gif)$/;
const dirOf = (familyId: string) => path.join(/*turbopackIgnore: true*/ env.UPLOAD_DIR, familyId);
const urlOf = (familyId: string, name: string) => `/api/photos/${familyId}/${name}`;
const list = (dir: string) => readdir(dir).catch(() => [] as string[]);

// On disk a photo is: 12 bytes nonce, 16 bytes tag, then the photo in AES-256-GCM.
const key = () => Buffer.from(hkdfSync("sha256", env.BETTER_AUTH_SECRET, "", "mylo photos", 32));

export function lock(photo: Buffer): Buffer {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), nonce);
  const data = Buffer.concat([cipher.update(photo), cipher.final()]);
  return Buffer.concat([nonce, cipher.getAuthTag(), data]);
}

export function unlock(file: Buffer): Buffer {
  const decipher = createDecipheriv("aes-256-gcm", key(), file.subarray(0, 12), { authTagLength: 16 });
  decipher.setAuthTag(file.subarray(12, 28));
  return Buffer.concat([decipher.update(file.subarray(28)), decipher.final()]);
}

/** Keeps a photo at <UPLOAD_DIR>/<family id>/<uuid>.jpg until a parent has looked at it. Null when too many are waiting. */
export async function savePhoto(familyId: string, photo: Buffer): Promise<string | null> {
  const dir = dirOf(familyId);
  if ((await list(dir)).length >= MAX_WAITING) return null;
  const name = `${crypto.randomUUID()}.jpg`;
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(/*turbopackIgnore: true*/ dir, name), lock(photo));
  return urlOf(familyId, name);
}

export async function loadPhoto(familyId: string, name: string): Promise<Buffer | null> {
  if (!FILE_NAME.test(name)) return null;
  try {
    return unlock(await readFile(path.join(/*turbopackIgnore: true*/ dirOf(familyId), name)));
  } catch {
    return null; // deleted, or not written by us
  }
}

export function isFamilyPhotoUrl(familyId: string, url: string) {
  const name = url.split("/").pop()!;
  return FILE_NAME.test(name) && url === urlOf(familyId, name);
}

export async function deletePhoto(familyId: string, url: string) {
  if (!isFamilyPhotoUrl(familyId, url)) return;
  // If this fails, tidyPhotos gets it within the hour.
  await unlink(path.join(/*turbopackIgnore: true*/ dirOf(familyId), url.split("/").pop()!)).catch(() => {});
}

/**
 * Deletes every photo that no parent still has to look at: checked ones, ones that were never sent in and ones of a
 * removed child. Runs every hour, see src/instrumentation.ts.
 */
export async function tidyPhotos(now = Date.now()) {
  await db
    .update(choreCompletion)
    .set({ photoUrl: null })
    .where(and(isNotNull(choreCompletion.photoUrl), ne(choreCompletion.status, "submitted")));
  const waiting = await db
    .select({ url: choreCompletion.photoUrl })
    .from(choreCompletion)
    .innerJoin(child, eq(child.id, choreCompletion.childId))
    .where(and(isNotNull(choreCompletion.photoUrl), eq(child.isActive, true)));
  const keep = new Set(waiting.map((w) => w.url));

  for (const familyId of await list(env.UPLOAD_DIR)) {
    for (const name of await list(dirOf(familyId))) {
      if (!FILE_NAME.test(name) || keep.has(urlOf(familyId, name))) continue;
      const file = path.join(/*turbopackIgnore: true*/ dirOf(familyId), name);
      // A new one may be on its way to being sent in.
      const info = await stat(file).catch(() => null);
      if (info && now - info.mtimeMs > HOUR) await unlink(file).catch(() => {});
    }
  }
}
