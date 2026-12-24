import { NextResponse } from "next/server";
import { createContext } from "@/lib/graphql/context";
import { loadPhoto } from "@/lib/photos";

/** Only for the parents of the family, who have to check it. */
export async function GET(request: Request, { params }: { params: Promise<{ family: string; name: string }> }) {
  const { family, name } = await params;
  const { parent } = await createContext(request);
  const photo = parent?.familyId === family ? await loadPhoto(family, name) : null;
  if (!photo) return NextResponse.json({ ok: false, message: "Photo not found" }, { status: 404 });

  return new NextResponse(new Uint8Array(photo), {
    // Not stored, or it would stay in the browser after it is deleted here.
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store" },
  });
}
