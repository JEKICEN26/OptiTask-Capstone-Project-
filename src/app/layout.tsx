import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppNav } from "@/components/app-nav";
import { SessionKeeper } from "@/components/session-keeper";
import "./globals.css";

export const metadata: Metadata = {
  title: "OptiTask",
  description: "Sistem manajemen penugasan dan pelacakan aktivitas berbasis web",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-canvas text-foreground md:flex-row">
        <AppNav />
        <SessionKeeper />
        <div className="min-w-0 flex-1">{children}</div>
      </body>
    </html>
  );
}
