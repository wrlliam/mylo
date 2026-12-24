"use client";

import dynamic from "next/dynamic";

// The chart shows today's date, which only the visitor's browser knows.
export const Demo = dynamic(() => import("./LiveDemo").then((m) => m.LiveDemo), {
  ssr: false,
  loading: () => <div className="h-[1000px] border-t bg-background lg:h-[640px]" />,
});

// Loaded on its own, so the text and the button never wait for three.js.
export const Room3D = dynamic(() => import("./Room").then((m) => m.Room), { ssr: false });
