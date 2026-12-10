import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GuardGrid — Workforce Compliance Marketplace",
  description:
    "Match pre-vetted specialist crews with active German and European heavy-industry projects in seconds.",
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
