import { NextResponse } from "next/server";
import { createContext } from "@/lib/graphql/context";
import { cleanJpeg } from "@/lib/jpeg";
import { MAX_PHOTO_BYTES, savePhoto } from "@/lib/photos";
import { readBody } from "@/lib/read-body";

const no = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });

export async function POST(request: Request) {
  const { child } = await createContext(request);
  if (!child) return no(401, "Not signed in");
  // Also keeps other websites out: a browser asks before it sends them this type.
  if (request.headers.get("content-type") !== "image/jpeg") return no(415, "Load this page again, then send the photo");

  const bytes = await readBody(request, MAX_PHOTO_BYTES);
  if (!bytes) return no(413, "That photo is too big");
  const photo = cleanJpeg(bytes);
  if (!photo) return no(415, "That is not a photo we can read. Try another one");
  const url = await savePhoto(child.child.parentId, photo);
  if (!url) return no(429, "Lots of photos are waiting. Ask a grown-up to check them, or send this one without");
  return NextResponse.json({ ok: true, data: { url } });
}
