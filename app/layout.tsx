import type { Metadata } from "next";
import { Playfair_Display, Courier_Prime, Cinzel } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({ 
  subsets: ["latin"], 
  variable: "--font-playfair",
});

const courier = Courier_Prime({ 
  weight: "400",
  subsets: ["latin"], 
  variable: "--font-courier",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
});

export const metadata: Metadata = {
  title: "Manga Converter - Vintage Edition",
  description: "Industrial Revolution Style YouTube to Manga",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${playfair.variable} ${courier.variable} ${cinzel.variable} bg-sepia-900 text-sepia-100 overflow-hidden antialiased`}>
        {children}
      </body>
    </html>
  );
}
