import type { Metadata } from "next";
import { SprintQuizGame } from "@/components/SprintQuizGame";

export const metadata: Metadata = {
  title: "60 Saniye Sprint Quiz",
  description:
    "Süper Lig, EuroLeague ve Sultanlar Ligi sorularıyla 60 saniyede rekor kır.",
  alternates: { canonical: "/oyunlar/sprint-quiz" },
};

export default function SprintQuizPage() {
  return <SprintQuizGame />;
}
