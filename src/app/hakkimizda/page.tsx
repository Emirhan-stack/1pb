import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Eye, ShieldCheck, Target } from "lucide-react";

export const metadata: Metadata = {
  title: "Hakkımızda, Misyon & Vizyon",
  description:
    "1pasabakar'ın hikayesi, misyonu, vizyonu ve bağımsız dijital spor yayıncılığı ilkeleri.",
  alternates: { canonical: "/hakkimizda" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <Compass className="h-3.5 w-3.5" />
          <span>Kurumsal</span>
        </span>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Hakkımızda & <span className="brand-gradient-text">1pasabakar</span>
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          <strong>1pasabakar</strong>, &ldquo;Bir pas, her şeyi değiştirebilir&rdquo;
          anlayışıyla futbol, basketbol ve voleybol dünyasını sade, hızlı ve
          özgün bir dille takip etmek için kurulmuş dijital spor platformudur.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center gap-2.5 text-[var(--primary)]">
            <Target className="h-5 w-5" />
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
              Misyonumuz
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            Gürültülü ve tıklama odaklı spor haberciliğinin aksine; okuyucuya
            doğrulanmış veriler, anlaşılır puan durumları, özgün analizler ve
            eğlenceli etkileşimli oyunlar sunarak sporu daha keyifli ve erişilebilir
            kılmak.
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center gap-2.5 text-[var(--secondary)]">
            <Eye className="h-5 w-5" />
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
              Vizyonumuz
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            Türkiye&apos;de ve Avrupa&apos;da futbol, basketbol ve voleybolu tek
            çatıda toplayan; web ve mobil uygulaması, kısa video içerikleri ve
            topluluk oyunlarıyla genç spor severlerin ilk başvurduğu modern spor
            markalarından biri olmak.
          </p>
        </section>
      </div>

      <section className="surface-card mt-6 rounded-2xl p-6">
        <div className="flex items-center gap-2.5 text-[var(--accent-gold)]">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
            Editoryal İlkelerimiz
          </h2>
        </div>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)] list-disc pl-5">
          <li>Tüm haber ve köşe yazıları özgün olarak hazırlanır; birebir kopya içerik yayınlanmaz.</li>
          <li>Söylenti niteliğindeki transfer haberleri güvenilirlik düzeyiyle açıkça etiketlenir.</li>
          <li>Hatalı veya güncelliğini yitiren bilgiler okur bildirimi üzerine hızla düzeltilir.</li>
          <li>Üç branşta (Futbol, Basketbol, Voleybol) dengeli ve tarafsız yayın çizgisi gözetilir.</li>
        </ul>
      </section>

      <div className="mt-8 flex flex-wrap gap-3 text-xs font-bold">
        <Link
          href="/kunye"
          className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[var(--primary)]"
        >
          Künye →
        </Link>
        <Link
          href="/iletisim"
          className="rounded-full bg-[var(--primary)] px-4 py-2 text-[var(--on-primary)]"
        >
          İletişime Geç →
        </Link>
      </div>
    </div>
  );
}
