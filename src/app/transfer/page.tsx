import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowLeftRight } from "lucide-react";
import { TransferRadar } from "@/components/TransferRadar";
import { getLiveTransfers } from "@/lib/transfers";

export const metadata: Metadata = {
  title: "Transfer Radarı",
  description:
    "Futbol, basketbol ve voleybolda güvenilirlik puanlı transfer söylentileri, görüşmeler ve resmi imzalar.",
  alternates: { canonical: "/transfer" },
};

async function LiveTransferRadar() {
  const items = await getLiveTransfers();
  return <TransferRadar items={items} />;
}

export default function TransferPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--secondary)]">
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>Transfer Radarı</span>
        </div>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Transfer <span className="brand-gradient-text">Masası</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Söylenti, görüşme ve resmi imza aşamalarını güvenilirlik yüzdesiyle takip et.
          Veriler canlı Supabase tablosundan okunur.
        </p>
      </header>

      <Suspense fallback={<TransferRadar />}>
        <LiveTransferRadar />
      </Suspense>
    </div>
  );
}
