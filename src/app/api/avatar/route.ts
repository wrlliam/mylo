import { NextRequest, NextResponse } from "next/server";
import { generateAvatarSvg } from "@/lib/dicebear";

export async function GET(request: NextRequest) {
  const seed = request.nextUrl.searchParams.get("seed") ?? "default";
  const size = parseInt(request.nextUrl.searchParams.get("size") ?? "128", 10);

  const svg = generateAvatarSvg(seed, size);

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
