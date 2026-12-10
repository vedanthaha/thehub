import type { Metadata } from "next";
import localFont from "next/font/local";
import "@fontsource-variable/inter";
import "@fontsource-variable/geist-mono";
import { MotionProvider } from "@/components/providers/motion-provider";
import "./globals.css";

const satoshi = localFont({
  src: [
    {
      path: "./fonts/Satoshi-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/Satoshi-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: "The Hub — A home for things people build",
  description:
    "Explore useful tools, independent software, open-source projects, and experiments made by people around the world.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={satoshi.variable}>
      <body className="min-h-screen antialiased selection:bg-[#59C7DF]/30 selection:text-[#142D40]">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
