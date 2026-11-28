import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pale Blue Dot — Dot-Matrix Earth",
  description:
    "A rotating, stippled globe drawn live with D3's orthographic projection. Drag to spin, scroll to zoom.",
  openGraph: {
    title: "Pale Blue Dot — Dot-Matrix Earth",
    description: "A rotating, stippled globe drawn live with D3's orthographic projection.",
    type: "website",
    url: "https://hirabarton.github.io/pale-blue-dot/",
    images: ["https://hirabarton.github.io/pale-blue-dot/preview.png"],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
