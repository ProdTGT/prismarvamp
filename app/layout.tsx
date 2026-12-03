import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./prisma-home.css";
import ChristmasCorner from "@/components/ChristmasCorner";
import ChristmasModal from "@/components/ChristmasModal";

export const metadata: Metadata = {
  title: "PrismaTech Inc.",
  description:
    "Amplify your brand with cutting-edge digital services from PrismaTech.",
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#040404",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <ChristmasCorner />
        <ChristmasModal />
      </body>
    </html>
  );
}
