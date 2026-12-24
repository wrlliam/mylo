import { NextRequest, NextResponse } from "next/server";
import { generateAvatarSvg } from "@/lib/dicebear";

export function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  return new NextResponse(generateAvatarSvg(searchParams.get("seed") ?? "default", searchParams.get("style") ?? ""), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
