import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
const inter = localFont({ src: "./inter.woff2", display: "swap" });
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "CampusMart | Shop your campus",
    template: "%s | CampusMart",
  },
  description:
    "Discover products, services and independent student sellers on campus.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
