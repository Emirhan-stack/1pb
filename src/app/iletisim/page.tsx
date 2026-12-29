import type { Metadata } from "next";
import { Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "1pasabakar editör ekibiyle iş birliği, haber bildirimi ve düzeltme talepleri.",
  alternates: { canonical: "/iletisim" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <Mail className="h-3.5 w-3.5" />
          <span>İletişim</span>
        </span>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          İletişim
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Haber ihbarı, içerik düzeltme, telif bildirimi ve iş birliği talepleri
          için iletişim kanallarımız çok yakında bu sayfada aktif edilecektir.
        </p>
      </header>
    </div>
  );
}
