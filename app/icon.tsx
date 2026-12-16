import { ImageResponse } from "next/og";

// Dynamic favicon generated from the same mark as components/brand/logo.tsx
// (hex values below are that component's --primary/--primary-foreground/
// --warm tokens, hand-converted from OKLCH since ImageResponse can't read
// CSS custom properties).
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 9,
          background: "#00785e",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="20" height="20" viewBox="0 0 20 20">
          <path
            d="M3 6.5C3 5.12 4.12 4 5.5 4h9C15.88 4 17 5.12 17 6.5v3C17 10.88 15.88 12 14.5 12H8l-2.6 2.2c-.33.28-.8.04-.8-.38V12h-.1C3.12 12 2 10.88 2 9.5v0"
            fill="#fcfcfc"
          />
          <path
            d="M6.5 8.1l1.7 1.7 3.3-3.4"
            fill="none"
            stroke="#f4a437"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
