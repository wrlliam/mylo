import { NextResponse } from "next/server";
import { createContext } from "@/lib/graphql/context";
import { MAX_PHOTO_BYTES, isPhotoType, savePhoto } from "@/lib/photos";

export async function POST(request: Request) {
  const { child, parent } = await createContext(request);
  const familyId = child?.child.parentId ?? parent?.familyId;
  if (!familyId) return NextResponse.json({ ok: false, message: "Not signed in" }, { status: 401 });

  const type = request.headers.get("content-type") ?? "";
  if (!isPhotoType(type)) {
    return NextResponse.json({ ok: false, message: "Use a JPEG, PNG, WebP or GIF photo" }, { status: 415 });
  }
  const tooBig = () => NextResponse.json({ ok: false, message: "That photo is over 10 MB" }, { status: 413 });
  if (Number(request.headers.get("content-length")) > MAX_PHOTO_BYTES) return tooBig();
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_PHOTO_BYTES) return tooBig();

  return NextResponse.json({ ok: true, data: { url: await savePhoto(familyId, type, bytes) } });
}
