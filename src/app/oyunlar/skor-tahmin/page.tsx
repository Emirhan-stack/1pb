import type { Metadata } from "next";
import { ScorePredictGame } from "@/components/ScorePredictGame";

export const metadata: Metadata = {
  title: "Skor Tahmin Ligi",
  description:
    "Haftanın futbol, basketbol ve voleybol maçlarına skor tahmini gir, kuponunu paylaş.",
  alternates: { canonical: "/oyunlar/skor-tahmin" },
};

export default function ScorePredictPage() {
  return <ScorePredictGame />;
}
