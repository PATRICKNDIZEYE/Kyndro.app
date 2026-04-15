import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kyndro — Your job search, on autopilot",
  description:
    "Kyndro finds matching roles, tailors your application materials, and submits automatically — no fake credentials, no spam. Wake up with momentum.",
  openGraph: {
    title: "Kyndro — Your job search, on autopilot",
    description:
      "Upload your resume, define your constraints, and let Kyndro apply to high-fit jobs while you sleep.",
    url: "https://kyndro.app",
    siteName: "Kyndro",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="bg-[#09090b] text-white font-[family-name:var(--font-inter)]">
        {children}
      </body>
    </html>
  );
}
