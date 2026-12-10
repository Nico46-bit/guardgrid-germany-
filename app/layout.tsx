import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlyIn — Workforce Compliance Marketplace",
  description:
    "Match verified field crews with active Australian heavy-industry projects in seconds, with pre-verified compliance details.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-AU">
      <body>{children}</body>
    </html>
  );
}
