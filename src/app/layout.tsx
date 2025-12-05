import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Strava Wrapped | Your Year in Motion",
  description:
    "Discover your yearly fitness journey with Strava Wrapped. See your total distance, elevation, time, and more in a beautiful, shareable format.",
  keywords: ["strava", "wrapped", "fitness", "running", "cycling", "sports", "year in review"],
  authors: [{ name: "Strava Wrapped" }],
  openGraph: {
    title: "Strava Wrapped | Your Year in Motion",
    description: "Discover your yearly fitness journey with Strava Wrapped",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Strava Wrapped | Your Year in Motion",
    description: "Discover your yearly fitness journey with Strava Wrapped",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
