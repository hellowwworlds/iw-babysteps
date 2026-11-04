import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "World Map",
  description: "A world map of cities, roads, streets, and landmarks.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
