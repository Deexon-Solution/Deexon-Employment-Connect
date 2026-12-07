import type { Metadata } from "next";
import { Anton, Inter, Mrs_Saint_Delafield } from "next/font/google";

import "./globals.css";

import { siteName, siteUrl } from "@/lib/site";
import { Providers } from "./providers";

const display = Anton({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});
const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const script = Mrs_Saint_Delafield({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  applicationName: siteName,
  description:
    "Jobs from verified employers across Nigeria, with the accommodation shown before you apply.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${script.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
