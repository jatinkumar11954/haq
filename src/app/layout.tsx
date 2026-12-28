import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "@/config/fonts";
import { THEME } from "@/config/theme";
import { cssVariables } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Haq: check a rejected health claim",
  description: "Check whether a health insurance rejection looks right, with proof from your policy.",
};

export const viewport: Viewport = { themeColor: THEME.color.primary };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables} style={cssVariables(THEME)}>
      <body>{children}</body>
    </html>
  );
}
