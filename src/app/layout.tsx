import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Great_Vibes, Inter } from "next/font/google";
import "./globals.css";

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-great-vibes",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Meera & Rajkumar — 50th Wedding Anniversary",
  description:
    "With the blessings of Dadi Maa, Meera & Rajkumar warmly invite you to join them for their 50th Wedding Anniversary celebrations on 27th & 28th January, 2027.",
  openGraph: {
    title: "Meera & Rajkumar — 50th Wedding Anniversary",
    description:
      "Join us in celebrating 50 golden years of Meera & Rajkumar — 27th & 28th January, 2027 in Basti.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#5c161a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${greatVibes.variable} ${cormorant.variable} ${inter.variable}`}
    >
      <body className="min-h-dvh antialiased selection:bg-[#c8a258]/30 selection:text-[#fbf2e6]">
        {children}
      </body>
    </html>
  );
}
