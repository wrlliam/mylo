import type { MetadataRoute } from "next";

/** Lets a family add Mylo to a tablet's home screen as a full-screen app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mylo",
    short_name: "Mylo",
    description: "A chore chart for the family tablet",
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#cf2e2a",
    // No start_url on purpose: the icon then opens the page it was added from, which is the family link.
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
