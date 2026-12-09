import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OptiTask",
  description: "Sistem manajemen penugasan dan pelacakan aktivitas berbasis web",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-neutral-200">
          <nav className="mx-auto flex w-full max-w-7xl items-center gap-5 px-4 py-3 text-sm">
            <Link href="/" className="font-semibold tracking-tight">OptiTask</Link>
            <Link href="/assignments" className="text-neutral-600 hover:text-neutral-900">Penugasan</Link>
            <Link href="/master" className="text-neutral-600 hover:text-neutral-900">Data Referensi</Link>
          </nav>
        </header>
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
