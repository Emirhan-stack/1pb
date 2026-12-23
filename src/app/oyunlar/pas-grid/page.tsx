import type { Metadata } from "next";
import { PasGridGame } from "@/components/PasGridGame";

export const metadata: Metadata = {
  title: "İki Takım Grid (3×3)",
  description:
    "Galatasaray, Fenerbahçe, Beşiktaş ile Inter, Real Madrid ve Barcelona ortak oyuncularını bul.",
  alternates: { canonical: "/oyunlar/pas-grid" },
};

export default function PasGridPage() {
  return <PasGridGame />;
}
