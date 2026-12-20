import type { Metadata, Viewport } from "next";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/red-hat-text";
import "./globals.css";
import { pageMetadata, siteUrl } from "@/lib/seo";

export const metadata: Metadata = { metadataBase: new URL(siteUrl()), ...pageMetadata({ path: "/" }) };
export const viewport: Viewport = { themeColor: "#052c74" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GH">
      <body>{children}</body>
    </html>
  );
}
