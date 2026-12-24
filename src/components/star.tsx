import { cn } from "@/lib/utils";

/** The four-pointed star from the Mylo logo. It always means points. */
export function Star({ className, outline }: { className?: string; outline?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-4 shrink-0 text-star", className)}>
      <path
        d="M12 1c.7 6.4 3.9 10 11 11-7.1 1-10.3 4.6-11 11-.7-6.4-3.9-10-11-11 7.1-1 10.3-4.6 11-11Z"
        fill={outline ? "none" : "currentColor"}
        stroke="currentColor"
        strokeWidth={outline ? 1.5 : 0}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Rewards. The Radix set has no present, so this one is drawn to match its 15px icons. */
export function Gift({ className }: { className?: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M1.5 4.5h12v3h-12zM2.5 7.5h10v6h-10zM7.5 4.5v9M7.5 4.5C6 4.5 4 4 4 2.700 4 1 7.5 1 7.5 4.5ZM7.5 4.5c1.5 0 3.5-.5 3.5-1.800C11 1 7.5 1 7.5 4.5Z" />
    </svg>
  );
}

/** Badges. Drawn like Gift, the Radix set has no medal either. */
export function Medal({ className }: { className?: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M4.5 6 2.500 1.500h3l2 4 2-4h3L10.500 6" />
      <circle cx="7.500" cy="9.500" r="4" />
    </svg>
  );
}

/** The Mylo wordmark, redrawn from src/assets/APP_ICON.png as one flat shape. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 145.4" role="img" aria-label="Mylo" className={cn("h-9 w-auto text-accent", className)}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M4 100Q0 100 0.7 96.1L10.4 39.5Q11.4 34 17 34L22.6 34Q28.2 34 29.3 39.5L36.4 74Q36.6 75.2 37.1 74.1L55.1 39Q57.6 34 63.2 34L69.2 34Q74 34 73.5 38.8L67.9 93.2Q67.2 100 60.4 100L57.4 100Q53.4 100 53.9 96L58.3 57.8Q58.4 56.8 57.9 57.7L41.8 88.8Q39.4 93.4 34.2 93.4L33.8 93.4Q28.6 93.4 27.5 88.3L20.6 57.2Q20.4 56.2 20.2 57.2L14.1 94.5Q13.2 100 7.6 100ZM86 48.2L90.4 48.2C93.2 48.2 94.2 49.6 94 51.6L89.8 81C89.4 86 91.6 89 95.6 89C102 89 107.2 84 108.6 74L111.4 52.4C111.8 49.6 113 48.2 116 48.2L120.4 48.2C123.4 48.2 124.4 49.8 124 52.4L117.2 96C114.4 114 104 122.8 88.6 122.8C77 122.8 72.6 118 74.2 113C75.2 109.4 77 108.2 79.6 109.4C81.6 110.4 85 112.2 90 112.2C97.4 112.2 103.6 107 105.2 95.6C105.4 94 104.8 94 103.8 95C100 98.8 95.6 100.6 90.4 100.6C83 100.6 76.4 96 76.4 85C76.4 83 76.8 81 77 79L80.6 53C81 49.6 82.4 48.2 86 48.2ZM142.8 0.6C143.8 0.6 144.2 1.8 144.2 3C145 15 148.4 18 156.2 20.2C157.6 20.6 157.6 21.2 156.2 21.4C150 22.2 147.4 24.4 147 29L139.4 85C139 89 140.6 89.8 142.4 90.8C144 91.6 144 92.6 143.8 94C143.2 99 142 101 136.6 101C130.4 101 127 98 127 91L127.6 83L135.2 29.6C135.8 24 132.4 22 127.4 21C126 20.6 126 20 127.4 19.6C136.8 17.4 138.6 13 141.6 2.4C141.8 1.2 142.2 0.6 142.8 0.6ZM179 47.4C193 47.4 200 57 200 69C200 86 188 100.6 172.4 100.6C158 100.6 150.8 91 150.8 80C150.8 62 163 47.4 179 47.4ZM177.8 58.2C170.4 58.2 164.2 67 164.2 78.6C164.2 86 167 90 172.6 90C181 90 186.4 80 186.4 69C186.4 62.4 183.6 58.2 177.8 58.2ZM52.4 140.2C80 129 112 123 140 123C148 122.8 157 123 160.6 123.6C168.4 124.8 168 130.6 160 130.6C128 129.6 92 134.4 57 144.2C53 145.4 49.8 145.4 49.8 143.2C49.8 142 50.8 141 52.4 140.2Z"
      />
    </svg>
  );
}
