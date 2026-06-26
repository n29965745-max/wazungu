import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Karibu Mwalimu | Teach Kiswahili. Earn Globally.",
  description: "The first platform dedicated to helping Kenyans earn money by teaching Kiswahili to foreigners worldwide.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`scroll-smooth h-full antialiased`}>
      <body className={`${inter.variable} ${poppins.variable} min-h-full flex flex-col font-sans`}>
        {children}
      </body>
    </html>
  );
}
