import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Kesäyrittäjyysakatemia – oppimisympäristö",
    template: "%s | Kesäyrittäjyysakatemia",
  },
  description:
    "Maksuton Kesäyrittäjyysakatemia-verkkokoulutus. Rakenna oma kesäyrityssuunnitelmasi vaihe vaiheelta.",
  robots: { index: false }, // oppimisympäristöä ei indeksoida
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fi" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
