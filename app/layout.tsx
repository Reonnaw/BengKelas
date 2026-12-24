import type { Metadata } from "next";
import { Barlow, Barlow_Semi_Condensed } from "next/font/google";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "600"],
});

const barlowSemiCondensed = Barlow_Semi_Condensed({
  variable: "--font-barlow-semi-condensed",
  subsets: ["latin"],
  weight: ["600"],
});

export const metadata: Metadata = {
  title: { default: "BengKelas", template: "%s | BengKelas" },
  description:
    "Latihan servis rem cakram dan belajar part motor matic, manual, dan kopling dalam 3D, untuk siswa SMK jurusan sepeda motor.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${barlow.variable} ${barlowSemiCondensed.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
