import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { PRICES_CHECKED_ON } from "@/lib/catalog";
import { longDate } from "@/lib/format";
import { SITE_NAME, siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

const description =
  "Describe your LLM workload and see which cheaper models pass your quality bar, which discounts you're missing, and what you'd save.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME}: find out what your LLM bill should be`, template: `%s | ${SITE_NAME}` },
  description,
  openGraph: { siteName: SITE_NAME, type: "website", title: "Find out what your LLM bill should be", description },
  twitter: { card: "summary_large_image", title: "Find out what your LLM bill should be", description },
};

export const viewport: Viewport = { themeColor: "#f1f4f1" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="font-sans">
        <a href="#main" className="btn btn-primary absolute left-4 top-4 z-10 -translate-y-24 focus:translate-y-0">
          Skip to content
        </a>
        <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4 sm:px-6">
          <Link href="/" className="display py-2 text-lg">
            {SITE_NAME}
          </Link>
          <nav aria-label="Main">
            <Link href="/methodology" className="link inline-block py-2">
              Prices and method
            </Link>
          </nav>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-rule">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-8 gap-y-2 px-4 py-8 text-sm text-muted sm:px-6">
            <p>A free tool from Meterline, a fictional company.</p>
            <p>
              Prices checked {longDate(PRICES_CHECKED_ON)}.{" "}
              <Link href="/methodology" className="link">
                See every source
              </Link>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
