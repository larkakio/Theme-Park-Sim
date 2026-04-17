import type { Metadata } from "next";
import { Geist, Geist_Mono, Orbitron } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  weight: ["500", "700", "900"],
});

const baseAppId =
  process.env.NEXT_PUBLIC_BASE_APP_ID ?? "theme-park-sim-local-dev";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: "Theme Park Sim",
  description: "Neon grid theme park builder on Base",
  icons: {
    icon: "/app-icon.jpg",
    apple: "/app-icon.jpg",
  },
  openGraph: {
    title: "Theme Park Sim",
    description: "Neon grid theme park builder on Base",
    images: [{ url: "/app-thumbnail.jpg", width: 1200, height: 628 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="base:app_id" content={baseAppId} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${orbitron.variable} antialiased`}
        style={
          {
            "--font-display": "var(--font-orbitron)",
          } as React.CSSProperties
        }
      >
        <Providers>
          <div className="scanlines" aria-hidden />
          {children}
        </Providers>
      </body>
    </html>
  );
}
