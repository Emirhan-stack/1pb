import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";

export const metadata: Metadata = {
  title: "Gizlilik Politikası & KVKK",
  description:
    "1pasabakar gizlilik politikası, kişisel verilerin korunması (KVKK) ve üçüncü taraf servis bilgilendirmesi.",
  alternates: { canonical: "/gizlilik-politikasi" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <Lock className="h-3.5 w-3.5" />
          <span>Yasal</span>
        </span>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Gizlilik Politikası & KVKK
        </h1>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          Son güncelleme: Aralık 2026
        </p>
      </header>

      <article className="surface-card space-y-6 rounded-2xl p-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <section>
          <h2 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
            1. Genel Bilgi
          </h2>
          <p className="mt-2">
            1pasabakar olarak ziyaretçilerimizin gizliliğine önem veriyoruz. Bu politika,
            1pasabakar.com üzerinden sunulan haber, skor, analiz ve mini oyun hizmetlerini
            kullanırken hangi verilerin işlendiğini açıklar.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
            2. İşlenen Veriler
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Ziyaretçilerimizden zorunlu üyelik veya kimlik bilgisi talep edilmez.</li>
            <li>Tema tercihi, favori takım seçimi ve mini oyun skorları tarayıcınızın yerel depolama alanında (localStorage) tutulur.</li>
            <li>Anonim ziyaretçi istatistikleri ve sayfa performansı, hizmet kalitesini artırmak için analiz araçlarıyla ölçülebilir.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
            3. Reklam ve Üçüncü Taraf Hizmetler
          </h2>
          <p className="mt-2">
            Sitemizde barındırma, veritabanı (Supabase) ve ileride reklam/analiz
            sağlayıcıları (Google Analytics, Google AdSense) gibi üçüncü taraf servisler
            kullanılabilir. Bu servisler kendi gizlilik politikaları çerçevesinde çerez
            kullanabilir. Ayrıntılar için{" "}
            <Link href="/cerez-politikasi" className="font-bold text-[var(--primary)] hover:underline">
              Çerez Politikası
            </Link>{" "}
            sayfamızı inceleyebilirsiniz.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
            4. İletişim ve Haklarınız
          </h2>
          <p className="mt-2">
            6698 sayılı KVKK kapsamındaki tüm soru ve talepleriniz için{" "}
            <Link href="/iletisim" className="font-bold text-[var(--primary)] hover:underline">
              iletişim sayfamızı
            </Link>{" "}
            ziyaret edebilirsiniz.
          </p>
        </section>
      </article>
    </div>
  );
}
