import type { Metadata } from "next";
import { Suspense } from "react";
import { Shield } from "lucide-react";
import { TeamsDirectory } from "@/components/TeamsDirectory";
import { getLiveTeams } from "@/lib/teams";

export const metadata: Metadata = {
  title: "Takımlar",
  description:
    "Futbol, basketbol ve voleybol kulüp sayfaları — puan durumu, fikstür, kadro ve haber tek yerde.",
  alternates: { canonical: "/takim" },
};

async function LiveTeamsDirectory() {
  const teams = await getLiveTeams();
  return <TeamsDirectory teams={teams} />;
}

export default function TeamsDirectoryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <Shield className="h-3.5 w-3.5" />
          <span>Takım Merkezleri</span>
        </div>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Tüm <span className="brand-gradient-text">Takımlar</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Lig seçip istediğin takımın sayfasına girerek maçlarını, puan durumu
          sırasını, teknik direktörünü, kadrosunu ve transfer gündemini tek
          ekranda takip et.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
            Takımlar yükleniyor...
          </div>
        }
      >
        <LiveTeamsDirectory />
      </Suspense>
    </div>
  );
}
