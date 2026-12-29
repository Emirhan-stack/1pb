import Image from "next/image";
import Link from "next/link";
import { InstagramIcon, YouTubeIcon } from "./SocialIcons";
import { ThemeToggle } from "./ThemeToggle";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="ring-brand-gradient rounded-full p-[2px]">
                <span className="block h-14 w-14 overflow-hidden rounded-full bg-black">
                  <Image
                    src="/brand/logo-main.png"
                    alt="1pasabakar"
                    width={56}
                    height={56}
                    className="h-full w-full object-cover"
                  />
                </span>
              </span>
              <div>
                <p className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  1<span className="brand-gradient-text">PASABAKAR</span>
                </p>
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  Bir pas, her şeyi değiştirebilir.
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              Futbol, basketbol ve voleybol gündemi, transfer radarı, puan durumları
              ve yakında yayına girecek günlük mini oyunlarla yeni nesil dijital spor
              merkezi.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/1pasabakartv/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                <InstagramIcon className="h-4 w-4" />
                <span>Instagram</span>
              </a>
              <a
                href="https://www.youtube.com/@1pasabakar"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--secondary)] hover:text-[var(--secondary)]"
              >
                <YouTubeIcon className="h-4 w-4" />
                <span>YouTube</span>
              </a>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-2">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Platform
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/" className="hover:text-[var(--primary)] transition-colors">
                  Gündem Akışı
                </Link>
              </li>
              <li>
                <Link href="/kose-yazilari" className="hover:text-[var(--primary)] transition-colors">
                  Köşe Yazıları & Dosyalar
                </Link>
              </li>
              <li>
                <Link href="/maclar" className="hover:text-[var(--primary)] transition-colors">
                  Maçlar & Puan Durumu
                </Link>
              </li>
              <li>
                <Link href="/takim" className="hover:text-[var(--primary)] transition-colors">
                  Takımlar
                </Link>
              </li>
              <li>
                <Link href="/transfer" className="hover:text-[var(--primary)] transition-colors">
                  Transfer Radarı
                </Link>
              </li>
              <li>
                <Link href="/oyunlar" className="hover:text-[var(--accent-gold)] transition-colors">
                  1Pas Oyun Alanı
                </Link>
              </li>
              <li>
                <Link href="/turkiye-kupasi" className="hover:text-[var(--primary)] transition-colors">
                  Türkiye Kupası
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Branşlar
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--sport-futbol)]" />
                <Link href="/#gundem" className="hover:text-[var(--sport-futbol)] transition-colors">
                  Futbol
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--sport-basketbol)]" />
                <Link href="/#gundem" className="hover:text-[var(--sport-basketbol)] transition-colors">
                  Basketbol
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--sport-voleybol)]" />
                <Link href="/#gundem" className="hover:text-[var(--sport-voleybol)] transition-colors">
                  Voleybol
                </Link>
              </li>
            </ul>
          </div>

          {/* Theme Preference */}
          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Görünüm Tercihi
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
              İster karanlık stadyum atmosferi ister ferah açık tema — tercihin
              tarayıcında saklanır.
            </p>
            <div className="mt-3.5">
              <ThemeToggle variant="segmented" />
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 1pasabakar. Tüm hakları saklıdır.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <Link href="/hakkimizda" className="hover:text-[var(--primary)] transition-colors">
              Hakkımızda
            </Link>
            <Link href="/kunye" className="hover:text-[var(--primary)] transition-colors">
              Künye
            </Link>
            <Link href="/iletisim" className="hover:text-[var(--primary)] transition-colors">
              İletişim
            </Link>
            <Link href="/gizlilik-politikasi" className="hover:text-[var(--primary)] transition-colors">
              Gizlilik & KVKK
            </Link>
            <Link href="/cerez-politikasi" className="hover:text-[var(--primary)] transition-colors">
              Çerez Politikası
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
