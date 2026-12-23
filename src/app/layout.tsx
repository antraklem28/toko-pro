import type { Metadata, Viewport } from "next";
import "./globals.css";
import Pwa from "@/components/Pwa";

export const metadata: Metadata = {
  title: "TokoPro — Manajemen Toko",
  description: "Aplikasi manajemen penjualan dan operasional toko",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#17956b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <Pwa />
        {children}
      </body>
    </html>
  );
}
