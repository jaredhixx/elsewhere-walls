import type { Metadata } from "next";
import StoreAnalytics from "@/components/store-analytics";
import "./globals.css";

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
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        {children}
        <StoreAnalytics />
      </body>
    </html>
  );
}
