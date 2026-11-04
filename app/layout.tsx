import type { Metadata, Viewport } from "next";
import { appCopy } from "@/lib/content/appCopy";
import "./globals.css";

export const metadata: Metadata = {
  title: appCopy.meta.title,
  description: appCopy.meta.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
