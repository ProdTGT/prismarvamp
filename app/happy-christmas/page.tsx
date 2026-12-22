import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import HappyChristmasCard from "@/components/happy-christmas/HappyChristmasCard";

export const metadata: Metadata = {
  title: "Happy Christmas | PrismaTech",
  description:
    "A Christmas card from PrismaTech — warm wishes for the season and the year ahead.",
};

export const viewport: Viewport = {
  themeColor: "#0b3026",
  width: "device-width",
  initialScale: 1,
};

export default function HappyChristmasPage() {
  preload("/lp/happy-christmas/letter.webp", { as: "image" });
  preload("/lp/happy-christmas/logo.png", { as: "image" });
  return <HappyChristmasCard />;
}
