import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/gentium-book-plus/400.css";
import "@fontsource/gentium-book-plus/400-italic.css";
import "@fontsource/gentium-book-plus/700.css";
import "./globals.css";
import { Providers } from "@/components/providers";
import { IastKeys } from "@/components/ui/iast-keys";

export const metadata: Metadata = {
  title: { default: "Taptajivanam — The Authorized Archive of Śrī Śrīmad Gour Govinda Swāmī Gurudeva", template: "%s — Taptajivanam" },
  description: "Lectures, transcriptions, books, quotes, letters and photos of Śrīla Gurudeva, Śrī Śrīmad Gour Govinda Swāmī Gurudeva.",
  icons: { icon: [{ url: "/brand/tab.svg?v=2", type: "image/svg+xml" }, { url: "/brand/tab-48.png?v=2", sizes: "48x48", type: "image/png" }, { url: "/brand/tab-192.png?v=2", sizes: "192x192", type: "image/png" }], shortcut: "/favicon.ico?v=2", apple: "/brand/apple-180.png" },
};
export const viewport: Viewport = { themeColor: "#853500" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
      </head>
      <body suppressHydrationWarning>
        <IastKeys />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
