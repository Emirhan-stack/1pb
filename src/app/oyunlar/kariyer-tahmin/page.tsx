import type { Metadata } from "next";
import { CareerGuessGame } from "@/components/CareerGuessGame";

export const metadata: Metadata = {
  title: "Kariyerden Tahmin",
  description:
    "Futbol, basketbol ve voleybol efsanelerini kulüp kariyerlerinden tahmin et.",
  alternates: { canonical: "/oyunlar/kariyer-tahmin" },
};

export default function CareerGuessPage() {
  return <CareerGuessGame />;
}
