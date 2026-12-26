import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import StoreAnalytics from "@/components/store-analytics";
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
  title: "Elsewhere Walls",
  description:
    "Explore free and premium original cinematic phone wallpapers from Elsewhere Walls.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <StoreAnalytics />
      </body>
    </html>
  );
}