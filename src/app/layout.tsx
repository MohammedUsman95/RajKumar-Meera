import type { Metadata, Viewport } from "next";
import "./globals.css";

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Great+Vibes&family=Inter:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,400;8..60,500&display=swap"
        />
      </head>
      <body className="min-h-dvh antialiased selection:bg-[#c8a258]/30 selection:text-[#fbf2e6]">
        {children}
      </body>
    </html>
  );
}
