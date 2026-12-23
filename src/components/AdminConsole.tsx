"use client";

import {
  ArrowLeftRight,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Feather,
  Globe,
  ImagePlus,
  Pencil,
  PlaySquare,
  Plus,
  RefreshCw,
  Rss,
  ShieldCheck,
  Table2,
  Trash2,
  X,
} from "lucide-react";
import { useRef, useState, useSyncExternalStore, type DragEvent } from "react";
import type { RssDraftItem } from "@/app/api/rss-radar/route";
import { slugifyTr } from "@/lib/seo";
import {
  supabaseInsert,
  supabaseUploadCoverDataUrl,
  type SupabaseAuthSession,
} from "@/lib/supabase";
import type { Sport } from "@/lib/types";
import { AdminAuthBar } from "./AdminAuthBar";
import { MatchesAdminTab } from "./MatchesAdminTab";
import { SportBadge } from "./SportBadge";
import { StandingsAdminTab } from "./StandingsAdminTab";

type AdminTab = "editor" | "rss" | "matches" | "standings" | "transfer" | "reels";

interface DraftArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  sport: Sport;
  category: string;
  league: string;
  coverUrl: string;
  sourceUrl: string;
  content: string;
  status: "draft" | "published";
  createdAt: string;
  syncedLive?: boolean;
}

interface DraftTransfer {
  id: string;
  player: string;
  sport: Sport;
  fromClub: string;
  toClub: string;
  reliability: number;
  status: "soylenti" | "gorusme" | "resmi";
}

interface DraftReel {
  id: string;
  title: string;
  sport: Sport;
  platform: "instagram" | "youtube";
  url: string;
  duration: string;
}

interface AdminStore {
  articles: DraftArticle[];
  transfers: DraftTransfer[];
  reels: DraftReel[];
}

const STORAGE_KEY = "1pb-admin-drafts-v1";
const EMPTY_STORE: AdminStore = { articles: [], transfers: [], reels: [] };
let cachedRaw: string | null = null;
let cachedStore: AdminStore = EMPTY_STORE;
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function getSnapshot(): AdminStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedStore;
    cachedRaw = raw;
    if (!raw) {
      cachedStore = EMPTY_STORE;
      return cachedStore;
    }
    const parsed = JSON.parse(raw) as Partial<AdminStore>;
    cachedStore = {
      articles: Array.isArray(parsed.articles) ? parsed.articles : [],
      transfers: Array.isArray(parsed.transfers) ? parsed.transfers : [],
      reels: Array.isArray(parsed.reels) ? parsed.reels : [],
    };
    return cachedStore;
  } catch {
    return EMPTY_STORE;
  }
}

function saveStore(next: AdminStore): boolean {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedStore = next;
    listeners.forEach((l) => l());
    return true;
  } catch {
    return false;
  }
}

function compressImageToDataUrl(file: File, maxWidth = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Dosya okunamadı"));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const img = new window.Image();
      img.onerror = () => reject(new Error("Görsel yüklenemedi"));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

interface AdminConsoleProps {
  supabaseConfigured: boolean;
}

export function AdminConsole({ supabaseConfigured }: AdminConsoleProps) {
  const store = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_STORE);
  const [tab, setTab] = useState<AdminTab>("editor");
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "error" } | null>(null);
  const [authSession, setAuthSession] = useState<SupabaseAuthSession | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const isAdmin = authSession?.user.app_metadata?.role === "admin";

  // Article editor state
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slugManual, setSlugManual] = useState("");
  const [summary, setSummary] = useState("");
  const [sport, setSport] = useState<Sport>("futbol");
  const [category, setCategory] = useState("Köşe Yazısı");
  const [league, setLeague] = useState("Süper Lig");
  const [coverUrl, setCoverUrl] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [content, setContent] = useState("");
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // RSS radar state
  const [rssLoading, setRssLoading] = useState(false);
  const [rssSource, setRssSource] = useState("all");
  const [rssItems, setRssItems] = useState<RssDraftItem[]>([]);
  const [rssNote, setRssNote] = useState<string | null>(null);
  const [rssMode, setRssMode] = useState<"live" | "fallback" | null>(null);

  // Transfer form state
  const [editingTransferId, setEditingTransferId] = useState<string | null>(null);
  const [trPlayer, setTrPlayer] = useState("");
  const [trSport, setTrSport] = useState<Sport>("futbol");
  const [trFrom, setTrFrom] = useState("");
  const [trTo, setTrTo] = useState("");
  const [trRel, setTrRel] = useState(65);
  const [trStatus, setTrStatus] = useState<DraftTransfer["status"]>("gorusme");

  // Reel form state
  const [editingReelId, setEditingReelId] = useState<string | null>(null);
  const [reelTitle, setReelTitle] = useState("");
  const [reelSport, setReelSport] = useState<Sport>("futbol");
  const [reelPlatform, setReelPlatform] =
    useState<DraftReel["platform"]>("instagram");
  const [reelUrl, setReelUrl] = useState("");
  const [reelDuration, setReelDuration] = useState("0:55");

  const showToast = (msg: string, kind: "ok" | "error" = "ok") => {
    setToast({ msg, kind });
    setTimeout(() => setToast(null), 4000);
  };

  const activeSlug = slugManual.trim() || slugifyTr(title) || "yeni-icerik";
  const titleLen = title.trim().length;
  const summaryLen = summary.trim().length;

  const resetArticleForm = () => {
    setEditingArticleId(null);
    setTitle("");
    setSlugManual("");
    setSummary("");
    setSport("futbol");
    setCategory("Köşe Yazısı");
    setLeague("Süper Lig");
    setCoverUrl("");
    setSourceUrl("");
    setContent("");
  };

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Lütfen geçerli bir görsel dosyası seç (PNG, JPG, WebP).");
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setCoverUrl(dataUrl);
      showToast("Kapak görseli eklendi (optimize edildi).");
    } catch {
      showToast("Görsel işlenemedi, farklı bir dosya dene.");
    }
  };

  const handleImageDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingImage(false);
    const file = e.dataTransfer.files?.[0];
    void handleImageFile(file);
  };

  const handlePublishToSupabase = async (art: DraftArticle) => {
    if (!authSession) {
      showToast("Supabase'e yazmak için önce yukarıdan Admin Girişi yap.", "error");
      return;
    }
    if (authSession.user.app_metadata?.role !== "admin") {
      showToast("Bu hesapta admin yetkisi (app_metadata.role = 'admin') yok.", "error");
      return;
    }

    setPublishingId(art.id);
    let finalCoverUrl = art.coverUrl;

    if (art.coverUrl.startsWith("data:")) {
      const { publicUrl, error: uploadErr } = await supabaseUploadCoverDataUrl(
        art.coverUrl,
        art.slug,
        authSession.access_token
      );
      if (uploadErr || !publicUrl) {
        setPublishingId(null);
        showToast(uploadErr || "Kapak görseli yüklenemedi.", "error");
        return;
      }
      finalCoverUrl = publicUrl;
    }

    const paragraphs = art.content
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const { error } = await supabaseInsert(
      "articles",
      {
        slug: art.slug,
        title: art.title,
        summary: art.summary,
        content: paragraphs.length > 0 ? paragraphs : [art.summary],
        sport: art.sport,
        category: art.category,
        league: art.league,
        cover_url: finalCoverUrl || null,
        source_url: art.sourceUrl || null,
        accent_label: art.category.toUpperCase(),
        status: "published",
        published_at: new Date().toISOString(),
      },
      authSession.access_token
    );
    setPublishingId(null);

    if (error) {
      showToast(`Yayın hatası: ${error}`, "error");
      return;
    }

    saveStore({
      ...store,
      articles: store.articles.map((item) =>
        item.id === art.id
          ? {
              ...item,
              coverUrl: finalCoverUrl,
              status: "published",
              syncedLive: true,
            }
          : item
      ),
    });
    showToast(`"${art.title}" canlı yayına alındı!`);
  };

  const handleEditArticle = (art: DraftArticle) => {
    setEditingArticleId(art.id);
    setTitle(art.title);
    setSlugManual(art.slug);
    setSummary(art.summary);
    setSport(art.sport);
    setCategory(art.category);
    setLeague(art.league);
    setCoverUrl(art.coverUrl);
    setSourceUrl(art.sourceUrl);
    setContent(art.content);
    setTab("editor");
    showToast("Taslak düzenleme moduna alındı.");
  };

  const handleSaveArticle = (status: DraftArticle["status"]) => {
    if (!title.trim() || !summary.trim()) {
      showToast("Başlık ve kısa özet alanları zorunlu.");
      return;
    }

    const entry: DraftArticle = {
      id: editingArticleId ?? `art-${Date.now()}`,
      title: title.trim(),
      slug: activeSlug,
      summary: summary.trim(),
      sport,
      category,
      league: league.trim() || "Genel",
      coverUrl: coverUrl.trim(),
      sourceUrl: sourceUrl.trim(),
      content: content.trim(),
      status,
      createdAt: new Date().toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const nextArticles = editingArticleId
      ? store.articles.map((item) =>
          item.id === editingArticleId ? entry : item
        )
      : [entry, ...store.articles];

    const ok = saveStore({ ...store, articles: nextArticles });
    if (!ok) {
      showToast(
        "Tarayıcı depolama alanı doldu — eski taslakları sil veya daha küçük görsel/URL kullan."
      );
      return;
    }

    const wasEditing = Boolean(editingArticleId);
    resetArticleForm();
    showToast(
      wasEditing
        ? "Taslak güncellendi!"
        : status === "published"
          ? "İçerik yayın listesine (yerel demo) kaydedildi!"
          : "Taslak olarak kaydedildi."
    );
  };

  const handleFetchRss = async (sourceOverride?: string) => {
    const targetSource = sourceOverride ?? rssSource;
    setRssSource(targetSource);
    setRssLoading(true);
    try {
      const res = await fetch(
        `/api/rss-radar?source=${encodeURIComponent(targetSource)}`
      );
      const json = (await res.json()) as {
        mode: "live" | "fallback";
        note: string;
        items: RssDraftItem[];
      };
      setRssItems(json.items);
      setRssNote(json.note);
      setRssMode(json.mode);
    } catch {
      setRssNote("RSS radarına bağlanırken hata oluştu.");
    } finally {
      setRssLoading(false);
    }
  };

  const handleAdoptRss = (item: RssDraftItem) => {
    setEditingArticleId(null);
    setTitle(item.title);
    setSlugManual("");
    setSummary(item.summary);
    setSport(item.sport);
    setSourceUrl(item.link);
    setCoverUrl(item.imageUrl ?? "");
    setCategory("Gündem");
    setTab("editor");
    showToast("Başlık editöre alındı — özgünleştirip yayınla!");
  };

  const resetTransferForm = () => {
    setEditingTransferId(null);
    setTrPlayer("");
    setTrSport("futbol");
    setTrFrom("");
    setTrTo("");
    setTrRel(65);
    setTrStatus("gorusme");
  };

  const handleEditTransfer = (tr: DraftTransfer) => {
    setEditingTransferId(tr.id);
    setTrPlayer(tr.player);
    setTrSport(tr.sport);
    setTrFrom(tr.fromClub);
    setTrTo(tr.toClub);
    setTrRel(tr.reliability);
    setTrStatus(tr.status);
  };

  const handleAddTransfer = () => {
    if (!trPlayer.trim() || !trTo.trim()) {
      showToast("Oyuncu ve hedef kulüp gerekli.");
      return;
    }
    const entry: DraftTransfer = {
      id: editingTransferId ?? `tr-${Date.now()}`,
      player: trPlayer.trim(),
      sport: trSport,
      fromClub: trFrom.trim() || "Kulüp Belirsiz",
      toClub: trTo.trim(),
      reliability: trRel,
      status: trStatus,
    };
    const nextTransfers = editingTransferId
      ? store.transfers.map((x) => (x.id === editingTransferId ? entry : x))
      : [entry, ...store.transfers];
    saveStore({ ...store, transfers: nextTransfers });
    const wasEditing = Boolean(editingTransferId);
    resetTransferForm();
    showToast(wasEditing ? "Transfer taslağı güncellendi." : "Transfer kartı taslağa eklendi.");
  };

  const resetReelForm = () => {
    setEditingReelId(null);
    setReelTitle("");
    setReelSport("futbol");
    setReelPlatform("instagram");
    setReelUrl("");
    setReelDuration("0:55");
  };

  const handleEditReel = (rl: DraftReel) => {
    setEditingReelId(rl.id);
    setReelTitle(rl.title);
    setReelSport(rl.sport);
    setReelPlatform(rl.platform);
    setReelUrl(rl.url);
    setReelDuration(rl.duration);
  };

  const handleAddReel = () => {
    if (!reelTitle.trim() || !reelUrl.trim()) {
      showToast("Başlık ve video linki gerekli.");
      return;
    }
    const entry: DraftReel = {
      id: editingReelId ?? `rl-${Date.now()}`,
      title: reelTitle.trim(),
      sport: reelSport,
      platform: reelPlatform,
      url: reelUrl.trim(),
      duration: reelDuration.trim() || "0:45",
    };
    const nextReels = editingReelId
      ? store.reels.map((x) => (x.id === editingReelId ? entry : x))
      : [entry, ...store.reels];
    saveStore({ ...store, reels: nextReels });
    const wasEditing = Boolean(editingReelId);
    resetReelForm();
    showToast(wasEditing ? "Video taslağı güncellendi." : "Video kartı taslağa eklendi.");
  };

  // Giriş yapılmamışsa veya admin yetkisi yoksa SADECE giriş kartını göster
  if (!authSession || !isAdmin) {
    return (
      <AdminAuthBar
        supabaseConfigured={supabaseConfigured}
        session={authSession}
        onSessionChange={setAuthSession}
      />
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Yönetim & İçerik</span>
        </div>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          1pasabakar <span className="brand-gradient-text">Editör Paneli</span>
        </h1>
      </header>

      <AdminAuthBar
        supabaseConfigured={supabaseConfigured}
        session={authSession}
        onSessionChange={setAuthSession}
      />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[80] max-w-sm rounded-2xl border px-4 py-3 text-xs font-bold shadow-2xl backdrop-blur-md ${
            toast.kind === "error"
              ? "border-rose-500/50 bg-[#1a0a0f]/95 text-rose-400"
              : "border-[var(--primary)]/50 bg-[#071409]/95 text-[#54F514]"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast.msg}</span>
          </span>
        </div>
      )}

      {/* Tabs */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5">
        {(
          [
            { id: "editor", label: "Haber / Köşe Yazısı", icon: Feather },
            { id: "rss", label: "RSS Gündem Radarı", icon: Rss },
            { id: "matches", label: "Maç / Kupa", icon: CalendarDays },
            { id: "standings", label: "Puan Durumu", icon: Table2 },
            { id: "transfer", label: "Transfer Kartı", icon: ArrowLeftRight },
            { id: "reels", label: "Reels / Shorts", icon: PlaySquare },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "bg-[var(--primary)] text-[var(--on-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Article / Column Editor */}
      {tab === "editor" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="surface-card space-y-4 rounded-2xl p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                {editingArticleId ? "Taslağı Düzenle" : "Yeni İçerik Editörü"}
              </h2>
              {editingArticleId && (
                <button
                  type="button"
                  onClick={resetArticleForm}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1 text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                  <span>İptal / Yeni İçerik</span>
                </button>
              )}
            </div>

            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
                <span>Başlık</span>
                <span
                  className={`font-mono ${
                    titleLen > 65 ? "text-amber-500" : "text-[var(--text-muted)]"
                  }`}
                >
                  {titleLen}/60 ideal
                </span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn. Derbide Orta Saha Presi Neden Kazandırır?"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                URL Slug (otomatik Türkçe SEO uyumlu)
              </label>
              <input
                type="text"
                value={slugManual}
                onChange={(e) => setSlugManual(e.target.value)}
                placeholder={slugifyTr(title) || "ornek-haber-basligi"}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
                <span>Meta Açıklama / Özet</span>
                <span
                  className={`font-mono ${
                    summaryLen > 165 ? "text-amber-500" : "text-[var(--text-muted)]"
                  }`}
                >
                  {summaryLen}/160 ideal
                </span>
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Google arama sonuçlarında ve kartta görünecek 1-2 cümlelik net özet."
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                  Branş
                </label>
                <select
                  value={sport}
                  onChange={(e) => setSport(e.target.value as Sport)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value="futbol">Futbol</option>
                  <option value="basketbol">Basketbol</option>
                  <option value="voleybol">Voleybol</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                  Format
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option>Köşe Yazısı</option>
                  <option>Taktik Analiz</option>
                  <option>Özel Dosya</option>
                  <option>Gündem</option>
                  <option>Transfer</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                  Lig
                </label>
                <input
                  type="text"
                  value={league}
                  onChange={(e) => setLeague(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                />
              </div>
            </div>

            {/* Cover Image Uploader + Preview + URL */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[var(--text-secondary)]">
                  Kapak Görseli
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCoverUrl("/brand/brand-bg-neon.jpg")}
                    className="text-[11px] font-semibold text-[var(--secondary)] hover:underline cursor-pointer"
                  >
                    Neon arka plan kullan
                  </button>
                  {coverUrl && (
                    <button
                      type="button"
                      onClick={() => setCoverUrl("")}
                      className="text-[11px] font-semibold text-rose-500 hover:underline cursor-pointer"
                    >
                      Görseli kaldır
                    </button>
                  )}
                </div>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingImage(true);
                }}
                onDragLeave={() => setIsDraggingImage(false)}
                onDrop={handleImageDrop}
                className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${
                  isDraggingImage
                    ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                    : "border-[var(--border-strong)] bg-[var(--surface-elevated)]"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleImageFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />

                {coverUrl ? (
                  <div className="relative h-48 w-full bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverUrl}
                      alt="Kapak önizleme"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-sm border border-white/20 hover:border-[var(--primary)] cursor-pointer"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        <span>Değiştir</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCoverUrl("")}
                        aria-label="Görseli kaldır"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-sm border border-white/20 hover:bg-rose-500 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center gap-2 px-4 py-7 text-center cursor-pointer"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                      <ImagePlus className="h-5 w-5" />
                    </span>
                    <p className="text-xs font-bold text-[var(--text-primary)]">
                      Bilgisayardan görsel seç veya buraya sürükleyip bırak
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      PNG, JPG, WebP · Otomatik optimize edilir (maks. 1200px)
                    </p>
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="url"
                  value={coverUrl.startsWith("data:") ? "" : coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="Veya görsel URL yapıştır (https://...)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="Kaynak notu URL (RSS taslaksa)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                Metin İçeriği
              </label>
              <textarea
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Özgün analiz paragraflarını buraya yaz..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleSaveArticle("draft")}
                className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--secondary)] cursor-pointer"
              >
                {editingArticleId ? "Taslağı Güncelle" : "Taslak Kaydet"}
              </button>
              <button
                type="button"
                onClick={() => handleSaveArticle("published")}
                className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-extrabold text-[var(--on-primary)] hover:bg-[var(--primary-hover)] cursor-pointer"
              >
                {editingArticleId ? "Güncelle & Yayına Al" : "Yayın Listesine Al"}
              </button>
            </div>
          </section>

          {/* Right: Live Google SERP Preview + Saved Drafts */}
          <aside className="space-y-6 lg:col-span-5">
            <section className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--secondary)]">
                <Globe className="h-3.5 w-3.5" />
                <span>Canlı Google Arama Önizlemesi</span>
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-[var(--text-muted)]">
                    1pasabakar.com › haber › {activeSlug}
                  </p>
                  <p className="mt-1 text-base font-semibold text-blue-500 dark:text-sky-400 leading-snug">
                    {title.trim() || "Başlık buraya gelecek"} | 1pasabakar
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {summary.trim() ||
                      "Meta açıklama burada görünür. 120–160 karakter arası özgün bir özet Google tıklama oranını artırır."}
                  </p>
                </div>
                {coverUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={coverUrl}
                    alt=""
                    className="h-16 w-16 shrink-0 rounded-xl object-cover border border-[var(--border)]"
                  />
                )}
              </div>
            </section>

            <section className="surface-card rounded-2xl p-5">
              <h3 className="font-display text-xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                Kayıtlı İçerikler ({store.articles.length})
              </h3>
              {store.articles.length === 0 ? (
                <p className="mt-3 text-xs text-[var(--text-muted)]">
                  Henüz yerel taslak yok. Üstteki formu doldurup kaydedebilirsin.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {store.articles.map((art) => (
                    <div
                      key={art.id}
                      className={`flex items-start justify-between gap-2.5 rounded-xl border p-3 transition-colors ${
                        editingArticleId === art.id
                          ? "border-[var(--primary)] bg-[var(--primary-soft)]/50"
                          : "border-[var(--border)] bg-[var(--surface-elevated)]"
                      }`}
                    >
                      {art.coverUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={art.coverUrl}
                          alt=""
                          className="h-12 w-12 shrink-0 rounded-lg object-cover border border-[var(--border)]"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <SportBadge sport={art.sport} compact />
                          {art.syncedLive ? (
                            <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--primary)]">
                              CANLI
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                              {art.status === "published" ? "Yayına Hazır" : "Taslak"}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate text-xs font-bold text-[var(--text-primary)]">
                          {art.title}
                        </p>
                        <p className="font-mono text-[10px] text-[var(--text-muted)]">
                          /haber/{art.slug}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {art.syncedLive && (
                          <a
                            href={`/haber/${art.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-[var(--border)] px-2 py-1 text-[10px] font-bold text-[var(--secondary)] hover:border-[var(--secondary)]"
                          >
                            Gör
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => void handlePublishToSupabase(art)}
                          disabled={publishingId === art.id}
                          title="Supabase'e Canlı Yayınla"
                          className="rounded-lg bg-[var(--primary-soft)] px-2 py-1 text-[10px] font-bold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--on-primary)] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {publishingId === art.id
                            ? "Yükleniyor..."
                            : art.syncedLive
                              ? "Güncelle"
                              : "Yayınla"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditArticle(art)}
                          aria-label="Düzenle"
                          title="Düzenle"
                          className="p-1 text-[var(--text-muted)] hover:text-[var(--primary)] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            saveStore({
                              ...store,
                              articles: store.articles.filter((x) => x.id !== art.id),
                            });
                            if (editingArticleId === art.id) resetArticleForm();
                          }}
                          aria-label="Sil"
                          title="Sil"
                          className="p-1 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      )}

      {/* TAB 2: RSS Draft Radar */}
      {tab === "rss" && (
        <section className="surface-card rounded-2xl p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                RSS Gündem Radarı (Sadece Taslak)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Kopya içerik riski almamak için başlıklar direkt yayınlanmaz; tek
                tıkla editöre çekip kendi dilinle özgünleştirirsin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleFetchRss()}
              disabled={rssLoading}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-xs font-extrabold text-[var(--on-primary)] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${rssLoading ? "animate-spin" : ""}`}
              />
              <span>{rssLoading ? "Taranıyor..." : "Gündemi Tara"}</span>
            </button>
          </div>

          {/* Source Filter Pills */}
          <div className="mt-5 flex flex-wrap gap-1.5">
            {[
              { id: "all", label: "Tümü (Karışık)" },
              { id: "mackolik", label: "Maçkolik" },
              { id: "transfermarkt", label: "Transfermarkt" },
              { id: "fanatik", label: "Fanatik" },
              { id: "fotomac", label: "Fotomaç" },
              { id: "aspor", label: "A Spor" },
              { id: "ntvspor-futbol", label: "NTV Futbol" },
              { id: "ntvspor-basketbol", label: "NTV Basket" },
              { id: "ntvspor-voleybol", label: "NTV Voleybol" },
              { id: "eurohoops", label: "Eurohoops TR" },
              { id: "haberturk", label: "Habertürk" },
              { id: "hurriyet", label: "Hürriyet" },
              { id: "433", label: "433" },
              { id: "samiyen", label: "Samiyen Haber" },
              { id: "nexus", label: "Nexus Sports" },
              { id: "bbc", label: "BBC Football" },
            ].map((src) => (
              <button
                key={src.id}
                type="button"
                onClick={() => handleFetchRss(src.id)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition-all cursor-pointer ${
                  rssSource === src.id
                    ? "bg-[var(--secondary)] text-[#05080D]"
                    : "border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {src.label}
              </button>
            ))}
          </div>

          {/* Direct Social / Portal Quick Watch Links (accounts without native XML RSS) */}
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-3 text-[11px]">
            <span className="font-bold uppercase tracking-wider text-[var(--text-muted)] mr-1">
              Hızlı Takip (Sosyal / Portal):
            </span>
            {[
              { label: "Samiyen Haber (X)", href: "https://x.com/_samiyenhaber" },
              { label: "Nexus Sports (X)", href: "https://x.com/nexustransfer" },
              { label: "433 (IG)", href: "https://www.instagram.com/433/" },
              { label: "Maçkolik", href: "https://www.mackolik.com/" },
              { label: "Transfermarkt", href: "https://www.transfermarkt.com.tr/" },
              { label: "Fanatik", href: "https://www.fanatik.com.tr/" },
            ].map((lnk) => (
              <a
                key={lnk.label}
                href={lnk.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-semibold text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                {lnk.label}
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            ))}
          </div>

          {rssNote && (
            <p className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
              <strong className="uppercase mr-1 text-[var(--secondary)]">
                [{rssMode === "live" ? "CANLI" : "ÖRNEK"}]
              </strong>
              {rssNote}
            </p>
          )}

          {rssItems.length === 0 ? (
            <p className="mt-6 text-sm text-[var(--text-muted)]">
              Gündem başlıklarını çekmek için &ldquo;Gündemi Tara&rdquo; butonuna bas.
            </p>
          ) : (
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {rssItems.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <SportBadge sport={item.sport} compact />
                    <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                      {item.source}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                    {item.summary}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--secondary)]"
                    >
                      Kaynak <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleAdoptRss(item)}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--primary)] px-3 py-1.5 text-[11px] font-extrabold text-[var(--on-primary)] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      Özetleyip Düzenle
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB: Maç / Türkiye Kupası */}
      {tab === "matches" && (
        <MatchesAdminTab authSession={authSession} onNotify={showToast} />
      )}

      {/* TAB: Standings Editor */}
      {tab === "standings" && (
        <StandingsAdminTab authSession={authSession} onNotify={showToast} />
      )}

      {/* TAB 4: Transfer */}
      {tab === "transfer" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="surface-card space-y-4 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                {editingTransferId ? "Transfer Taslağını Düzenle" : "Transfer Kartı Ekle"}
              </h2>
              {editingTransferId && (
                <button
                  type="button"
                  onClick={resetTransferForm}
                  className="text-[11px] font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  İptal
                </button>
              )}
            </div>
            <input
              type="text"
              value={trPlayer}
              onChange={(e) => setTrPlayer(e.target.value)}
              placeholder="Oyuncu adı"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={trFrom}
                onChange={(e) => setTrFrom(e.target.value)}
                placeholder="Geldiği kulüp"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={trTo}
                onChange={(e) => setTrTo(e.target.value)}
                placeholder="Hedef kulüp"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={trSport}
                onChange={(e) => setTrSport(e.target.value as Sport)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="futbol">Futbol</option>
                <option value="basketbol">Basketbol</option>
                <option value="voleybol">Voleybol</option>
              </select>
              <select
                value={trStatus}
                onChange={(e) =>
                  setTrStatus(e.target.value as DraftTransfer["status"])
                }
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="soylenti">Söylenti</option>
                <option value="gorusme">Görüşme</option>
                <option value="resmi">Resmi</option>
              </select>
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs font-bold text-[var(--text-secondary)]">
                <span>Güvenilirlik</span>
                <span className="font-mono text-[var(--primary)]">%{trRel}</span>
              </label>
              <input
                type="range"
                min={10}
                max={100}
                value={trRel}
                onChange={(e) => setTrRel(Number(e.target.value))}
                className="w-full accent-[#54F514]"
              />
            </div>
            <button
              type="button"
              onClick={handleAddTransfer}
              className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-extrabold text-[var(--on-primary)] cursor-pointer"
            >
              {editingTransferId ? "Değişiklikleri Kaydet" : "Taslaklara Ekle"}
            </button>
          </section>

          <section className="surface-card rounded-2xl p-6">
            <h3 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
              Eklenen Transfer Taslakları ({store.transfers.length})
            </h3>
            <div className="mt-4 space-y-2.5">
              {store.transfers.map((tr) => (
                <div
                  key={tr.id}
                  className={`flex items-center justify-between rounded-xl border p-3 text-xs ${
                    editingTransferId === tr.id
                      ? "border-[var(--primary)] bg-[var(--primary-soft)]/50"
                      : "border-[var(--border)] bg-[var(--surface-elevated)]"
                  }`}
                >
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">
                      {tr.player} · %{tr.reliability}
                    </p>
                    <p className="text-[var(--text-muted)]">
                      {tr.fromClub} → {tr.toClub} ({tr.status})
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEditTransfer(tr)}
                      aria-label="Düzenle"
                      className="text-[var(--text-muted)] hover:text-[var(--primary)] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        saveStore({
                          ...store,
                          transfers: store.transfers.filter((x) => x.id !== tr.id),
                        });
                        if (editingTransferId === tr.id) resetTransferForm();
                      }}
                      aria-label="Sil"
                      className="text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Reels */}
      {tab === "reels" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="surface-card space-y-4 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                {editingReelId ? "Video Taslağını Düzenle" : "Reels / Shorts Ekle"}
              </h2>
              {editingReelId && (
                <button
                  type="button"
                  onClick={resetReelForm}
                  className="text-[11px] font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  İptal
                </button>
              )}
            </div>
            <input
              type="text"
              value={reelTitle}
              onChange={(e) => setReelTitle(e.target.value)}
              placeholder="Video başlığı"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
            />
            <input
              type="url"
              value={reelUrl}
              onChange={(e) => setReelUrl(e.target.value)}
              placeholder="https://www.instagram.com/reel/..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={reelSport}
                onChange={(e) => setReelSport(e.target.value as Sport)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="futbol">Futbol</option>
                <option value="basketbol">Basketbol</option>
                <option value="voleybol">Voleybol</option>
              </select>
              <select
                value={reelPlatform}
                onChange={(e) =>
                  setReelPlatform(e.target.value as DraftReel["platform"])
                }
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="instagram">Instagram</option>
                <option value="youtube">YouTube</option>
              </select>
              <input
                type="text"
                value={reelDuration}
                onChange={(e) => setReelDuration(e.target.value)}
                placeholder="0:55"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
              />
            </div>
            <button
              type="button"
              onClick={handleAddReel}
              className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-extrabold text-[var(--on-primary)] cursor-pointer"
            >
              {editingReelId ? "Değişiklikleri Kaydet" : "Video Taslağı Ekle"}
            </button>
          </section>

          <section className="surface-card rounded-2xl p-6">
            <h3 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
              Eklenen Videolar ({store.reels.length})
            </h3>
            <div className="mt-4 space-y-2.5">
              {store.reels.map((rl) => (
                <div
                  key={rl.id}
                  className={`flex items-center justify-between rounded-xl border p-3 text-xs ${
                    editingReelId === rl.id
                      ? "border-[var(--primary)] bg-[var(--primary-soft)]/50"
                      : "border-[var(--border)] bg-[var(--surface-elevated)]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[var(--text-primary)]">
                      {rl.title}
                    </p>
                    <p className="text-[var(--text-muted)]">
                      {rl.platform} · {rl.sport} · {rl.duration}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEditReel(rl)}
                      aria-label="Düzenle"
                      className="text-[var(--text-muted)] hover:text-[var(--primary)] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        saveStore({
                          ...store,
                          reels: store.reels.filter((x) => x.id !== rl.id),
                        });
                        if (editingReelId === rl.id) resetReelForm();
                      }}
                      aria-label="Sil"
                      className="text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
