import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const serif = Fraunces({
  subsets: ["latin"],
  variable: "--f-serif",
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--f-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ResepKita",
    template: "%s · ResepKita",
  },
  description: "Katalog resep makanan dan minuman.",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="id" className={`${serif.variable} ${sans.variable}`}>
      <body className="bg-cream font-sans text-forest antialiased">
        {children}
      </body>
    </html>
  );
}