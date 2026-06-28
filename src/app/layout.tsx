import type { Metadata } from "next";
import { Roboto, Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Cloud Workers | Hire Talent. Find Freelance Jobs.",
  description:
    "Cloud Workers connects businesses with skilled professionals and helps job seekers find remote and freelance opportunities. Your team is our priority — hire with confidence.",
  icons: {
    icon: [{ url: "/brand/cloudworkers-favicon.webp", type: "image/webp" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`scroll-smooth h-full antialiased`}>
      <body
        className={`${roboto.variable} ${playfair.variable} ${poppins.variable} min-h-full flex flex-col font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
