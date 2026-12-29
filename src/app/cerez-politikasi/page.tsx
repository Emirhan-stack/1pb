import type { Metadata } from "next";
import { Cookie } from "lucide-react";

export const metadata: Metadata = {
  title: "Çerez Politikası",
  description:
    "1pasabakar çerez (cookie) ve yerel depolama kullanımı hakkında bilgilendirme.",
  alternates: { canonical: "/cerez-politikasi" },
};

export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <Cookie className="h-3.5 w-3.5" />
          <span>Yasal</span>
        </span>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Çerez Politikası
        </h1>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          Son güncelleme: Aralık 2026
        </p>
      </header>

      <article className="surface-card space-y-6 rounded-2xl p-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <section>
          <h2 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
            Çerez Nedir?
          </h2>
          <p className="mt-2">
            Çerezler ve yerel depolama kayıtları, web sitelerinin tercihlerinizi
            hatırlaması ve deneyiminizi iyileştirmesi için tarayıcınızda saklanan küçük
            veri dosyalarıdır.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
            Kullandığımız Türler
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li><strong>Zorunlu / İşlevsel:</strong> Sitenin güvenli ve düzgün çalışması (yönetim oturumları dahil).</li>
            <li><strong>Tercih Kayıtları:</strong> Karanlık/açık tema, favori takım ve oyun skorlarınız.</li>
            <li><strong>Analiz & Reklam:</strong> İleride etkinleştirilecek Google Analytics veya Google AdSense gibi araçlar tarafından kullanılan anonim ölçüm çerezleri.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
            Çerezleri Nasıl Yönetebilirsiniz?
          </h2>
          <p className="mt-2">
            Tarayıcınızın gizlilik ayarlarından çerezleri dilediğiniz zaman silebilir veya
            engelleyebilirsiniz. Zorunlu kayıtları devre dışı bırakmanız halinde tema veya
            favori takım tercihleriniz hatırlanmayabilir.
          </p>
        </section>
      </article>
    </div>
  );
}
