import { Mukta, Noto_Sans_Telugu, Rubik } from "next/font/google";

/**
 * Fonts are downloaded at build time and served by Haq, so phones never contact Google for them.
 * Next.js needs plain values here. `globals.css` sets which font each kind of text uses.
 */
const heading = Rubik({ subsets: ["latin"], variable: "--font-rubik" });
const body = Mukta({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-mukta" });
const telugu = Noto_Sans_Telugu({ preload: false, variable: "--font-telugu" });

export const fontVariables = [heading, body, telugu].map((font) => font.variable).join(" ");
