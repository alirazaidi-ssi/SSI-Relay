import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SSI Relay | Exit knowledge capture",
  description:
    "SSI Relay — multi-agent employee handoff. Map work, close gaps, export pack (synthetic demo).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}