import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Künye",
  description: "1pasabakar yayın künyesi, editoryal yönetim ve telif bildirimi.",
  alternates: { canonical: "/kunye" },
};

export default function ImprintPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <FileText className="h-3.5 w-3.5" />
          <span>Yayın Bilgileri</span>
        </span>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Künye
        </h1>
      </header>

      <section className="surface-card divide-y divide-[var(--border)] rounded-2xl overflow-hidden text-sm">
        {[
          { label: "Yayın Adı", value: "1pasabakar (1pasabakar.com)" },
          { label: "Yayın Türü", value: "Bağımsız Dijital Spor Platformu" },
          { label: "Kapsam", value: "Futbol, Basketbol, Voleybol, Analiz, Skor & Oyun" },
          { label: "Genel Yayın Yönetmeni", value: "1pasabakar Editör Masası" },
          { label: "Sunucu & Altyapı", value: "Türkiye / Avrupa CDN (HTTPS korumalı)" },
        ].map((item) => (
          <div key={item.label} className="grid gap-1 px-6 py-4 sm:grid-cols-3">
            <dt className="font-bold text-[var(--text-primary)]">{item.label}</dt>
            <dd className="text-[var(--text-secondary)] sm:col-span-2">{item.value}</dd>
          </div>
        ))}
      </section>

      <section className="surface-card mt-6 rounded-2xl p-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <h2 className="font-display text-xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
          Telif & Düzeltme Bildirimi
        </h2>
        <p className="mt-2">
          1pasabakar&apos;da yayınlanan özgün analiz, görsel düzenleme ve oyun
          içeriklerinin tüm hakları saklıdır. Kaynak gösterilmeden izinsiz kopyalanması
          yasaktır. Telif, düzeltme veya kaldırma talepleriniz için{" "}
          <Link href="/iletisim" className="font-bold text-[var(--primary)] hover:underline">
            iletişim sayfamızdan
          </Link>{" "}
          bize ulaşabilirsiniz.
        </p>
      </section>
    </div>
  );
}
