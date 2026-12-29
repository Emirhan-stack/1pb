"use client";

import { CheckCircle2, CircleAlert, Sparkles } from "lucide-react";

interface SeoScoreCardProps {
  title: string;
  metaTitle: string;
  metaDescription: string;
  slug: string;
  focusKeyword: string;
  content: string;
  coverUrl: string;
  coverAlt: string;
}

interface SeoCheck {
  label: string;
  ok: boolean;
  points: number;
  hint: string;
}

function normTr(s: string): string {
  return s.toLocaleLowerCase("tr-TR").trim();
}

export function SeoScoreCard({
  title,
  metaTitle,
  metaDescription,
  slug,
  focusKeyword,
  content,
  coverUrl,
  coverAlt,
}: SeoScoreCardProps) {
  const effectiveTitle = (metaTitle || title).trim();
  const effectiveDesc = metaDescription.trim();
  const kw = normTr(focusKeyword);
  const words = content.trim().split(/\s+/).filter(Boolean).length;

  const checks: SeoCheck[] = [
    {
      label: "SEO Başlığı 35–65 karakter",
      ok: effectiveTitle.length >= 35 && effectiveTitle.length <= 65,
      points: 15,
      hint: `Şu an ${effectiveTitle.length} karakter`,
    },
    {
      label: "Meta açıklama 100–160 karakter",
      ok: effectiveDesc.length >= 100 && effectiveDesc.length <= 160,
      points: 15,
      hint: `Şu an ${effectiveDesc.length} karakter`,
    },
    {
      label: "Temiz Türkçe SEO slug",
      ok: slug.length >= 8 && /^[a-z0-9-]+$/.test(slug),
      points: 10,
      hint: slug ? `/${slug}` : "Başlık girince oluşur",
    },
    {
      label: "Odak anahtar kelime tanımlı",
      ok: kw.length >= 3,
      points: 10,
      hint: kw ? `"${focusKeyword.trim()}"` : "Örn. süper lig derbi",
    },
    {
      label: "Anahtar kelime başlıkta geçiyor",
      ok: Boolean(kw && normTr(effectiveTitle).includes(kw)),
      points: 15,
      hint: "Google sıralamasında en güçlü sinyal",
    },
    {
      label: "Anahtar kelime meta açıklamada geçiyor",
      ok: Boolean(kw && normTr(effectiveDesc).includes(kw)),
      points: 10,
      hint: "Tıklama oranını (CTR) artırır",
    },
    {
      label: "En az 150 kelime içerik",
      ok: words >= 150,
      points: 15,
      hint: `Şu an ${words} kelime`,
    },
    {
      label: "Kapak görseli ve alt yazısı dolu",
      ok: Boolean(coverUrl.trim() && coverAlt.trim().length >= 5),
      points: 10,
      hint: "Google Görseller için önemli",
    },
  ];

  const score = checks.reduce((sum, c) => sum + (c.ok ? c.points : 0), 0);
  const badge =
    score >= 80
      ? { text: "Güçlü", cls: "bg-[var(--primary-soft)] text-[var(--primary)]" }
      : score >= 50
        ? { text: "Orta", cls: "bg-amber-500/15 text-amber-500" }
        : { text: "Geliştir", cls: "bg-rose-500/15 text-rose-500" };

  return (
    <div className="surface-card rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--primary)]" />
          <h3 className="font-display text-lg font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
            Canlı SEO Puanı
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${badge.cls}`}>
            {badge.text}
          </span>
          <span className="font-mono text-xl font-extrabold tabular-nums text-[var(--text-primary)]">
            {score}
            <span className="text-xs font-semibold text-[var(--text-muted)]">/100</span>
          </span>
        </div>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-elevated)]">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${score}%`,
            background:
              score >= 80
                ? "var(--primary)"
                : score >= 50
                  ? "#f59e0b"
                  : "#f43f5e",
          }}
        />
      </div>

      <ul className="mt-4 space-y-2 text-xs">
        {checks.map((c) => (
          <li key={c.label} className="flex items-start justify-between gap-2">
            <span className="inline-flex items-start gap-2">
              {c.ok ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
              ) : (
                <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              )}
              <span
                className={
                  c.ok
                    ? "font-semibold text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)]"
                }
              >
                {c.label}
              </span>
            </span>
            <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
              {c.hint}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
