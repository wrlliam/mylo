import { NextResponse } from "next/server";
import { createContext } from "@/lib/graphql/context";
import { loadPhoto } from "@/lib/photos";

export async function GET(request: Request, { params }: { params: Promise<{ family: string; name: string }> }) {
  const { family, name } = await params;
  const { child, parent } = await createContext(request);
  const allowed = parent?.familyId === family || child?.child.parentId === family;
  const photo = allowed ? await loadPhoto(family, name) : null;
  if (!photo) return NextResponse.json({ ok: false, message: "Photo not found" }, { status: 404 });

  return new NextResponse(new Uint8Array(photo.bytes), {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
