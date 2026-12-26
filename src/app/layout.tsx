import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  axes: ["wdth"],
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://portfolio-ikye.vercel.app"),
  title: "Vinith Sai Reddy — Full Stack & Mobile Developer",
  description:
    "Full stack and mobile developer in Bengaluru. I build from the tap to the server: React Native, Next.js, Spring Boot, AWS and AI.",
  keywords: [
    "Full Stack Developer",
    "Mobile Developer",
    "React Native",
    "Next.js",
    "Spring Boot",
    "AWS",
    "Bangalore",
  ],
  authors: [{ name: "Vinith Sai Reddy" }],
  openGraph: {
    type: "website",
    url: "https://portfolio-ikye.vercel.app",
    title: "Vinith Sai Reddy — I build from the tap to the server",
    description:
      "Full stack and mobile developer in Bengaluru. React Native, Next.js, Spring Boot, AWS and AI.",
    images: [
      {
        url: "/og-preview.png",
        width: 1200,
        height: 630,
        alt: "Vinith Sai Reddy — Full Stack & Mobile Developer",
      },
    ],
    siteName: "Vinith Sai Reddy Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vinith Sai Reddy — I build from the tap to the server",
    description:
      "Full stack and mobile developer in Bengaluru. React Native, Next.js, Spring Boot, AWS and AI.",
    images: ["/og-preview.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${instrumentSans.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <SmoothScroll />
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
