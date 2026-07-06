import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "MQBoysPG | Premium Boys' Paying Guest & Hostel Accommodation",
  description: "Experience premium, fully-managed co-living spaces for boys with MQBoysPG. Premium single, double, triple and four-sharing rooms equipped with Wi-Fi, AC, security, power backup and delicious food.",
  keywords: "mqboyspg, boys hostel booking, boys pg booking, pg booking, hostel booking, co-living spaces, premium pg, student housing, single sharing pg, double sharing pg, student hostel",
  openGraph: {
    title: "MQBoysPG | Premium Boys' Co-living & Hostel Spaces",
    description: "Book high-quality sharing rooms for boys with modern facilities including high-speed Wi-Fi, laundry, dynamic meal plans, and secure 24/7 access.",
    type: "website",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-bg-main text-text-main transition-colors duration-300 font-sans">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
