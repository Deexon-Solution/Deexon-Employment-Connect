import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Syne } from "next/font/google";

import "./globals.css";

import { siteUrl } from "@/lib/site";
import { Providers } from "./providers";

const display = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "700", "800"],
});
const body = Inter({ variable: "--font-body", subsets: ["latin"], weight: ["400", "600", "700"] });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["500"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Deexon Employment Connects",
    template: "%s | Deexon Employment Connects",
  },
  description: "Connect Nigerian job seekers and employers safely.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
