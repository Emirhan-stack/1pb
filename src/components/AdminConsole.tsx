"use client";

import {
  ArrowLeftRight,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Feather,
  Globe,
  ImagePlus,
  MessageSquareText,
  Pencil,
  PlaySquare,
  Plus,
  RefreshCw,
  Rss,
  Send,
  ShieldCheck,
  Table2,
  Trash2,
  Users,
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
import { EditorsAdminTab } from "./EditorsAdminTab";
import { MatchesAdminTab } from "./MatchesAdminTab";
import { PollAdminTab } from "./PollAdminTab";
import { PendingReviewsPanel, type EditableLiveArticle } from "./PendingReviewsPanel";
import { ReelsAdminTab } from "./ReelsAdminTab";
import { SeoScoreCard } from "./SeoScoreCard";
import { SportBadge } from "./SportBadge";
import { StandingsAdminTab } from "./StandingsAdminTab";
import { TransferAdminTab } from "./TransferAdminTab";

type AdminTab = "editor" | "rss" | "matches" | "standings" | "transfer" | "reels" | "poll" | "editors";

interface DraftArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  sport: Sport;
  category: string;
  league: string;
  coverUrl: string;
  coverAlt?: string;
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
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

const SESSION_STORAGE_KEY = "1pb-admin-session-v1";
let cachedSessionRaw: string | null = null;
let cachedSessionVal: SupabaseAuthSession | null = null;

function readSavedSession(): SupabaseAuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw === cachedSessionRaw) return cachedSessionVal;
    cachedSessionRaw = raw;
    if (!raw) {
      cachedSessionVal = null;
      return null;
    }
    const parsed = JSON.parse(raw) as SupabaseAuthSession;
    if (parsed?.access_token && parsed?.expires_at > Date.now()) {
      cachedSessionVal = parsed;
      return parsed;
    }
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    cachedSessionVal = null;
    return null;
  } catch {
    return null;
  }
}

export function AdminConsole({ supabaseConfigured }: AdminConsoleProps) {
  const store = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_STORE);
  const savedSession = useSyncExternalStore(subscribe, readSavedSession, () => null);
  const [tab, setTab] = useState<AdminTab>("editor");
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "error" } | null>(null);
  const [manualSession, setManualSession] = useState<SupabaseAuthSession | null | undefined>(undefined);
  const authSession = manualSession === undefined ? savedSession : manualSession;
  const setAuthSession = (next: SupabaseAuthSession | null) => setManualSession(next);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const role = authSession?.user.app_metadata?.role;
  const isAdmin = role === "admin";
  const isEditor = role === "editor";
  const hasAccess = isAdmin || isEditor;

  // Article editor state
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slugManual, setSlugManual] = useState("");
  const [summary, setSummary] = useState("");
  const [sport, setSport] = useState<Sport>("futbol");
  const [category, setCategory] = useState("Köşe Yazısı");
  const [league, setLeague] = useState("Süper Lig");
  const [coverUrl, setCoverUrl] = useState("");
  const [coverAlt, setCoverAlt] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [focusKeyword, setFocusKeyword] = useState("");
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
    setCoverAlt("");
    setMetaTitle("");
    setMetaDescription("");
    setFocusKeyword("");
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
        cover_alt: art.coverAlt || null,
        meta_title: art.metaTitle || null,
        meta_description: art.metaDescription || null,
        focus_keyword: art.focusKeyword || null,
        source_url: art.sourceUrl || null,
        accent_label: art.category.toUpperCase(),
        status: "published",
        needs_review: false,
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

  const handleSubmitDraftForReview = async () => {
    if (!authSession || !hasAccess) {
      showToast("Önce yetkili hesabınla giriş yap.", "error");
      return;
    }
    if (!title.trim() || !summary.trim()) {
      showToast("Başlık ve kısa özet alanları zorunlu.", "error");
      return;
    }
    setPublishingId("editor-submit");
    let finalCoverUrl = coverUrl.trim();
    if (finalCoverUrl.startsWith("data:")) {
      const { publicUrl, error: uploadErr } = await supabaseUploadCoverDataUrl(
        finalCoverUrl,
        activeSlug,
        authSession.access_token
      );
      if (uploadErr || !publicUrl) {
        setPublishingId(null);
        showToast(uploadErr || "Kapak görseli yüklenemedi.", "error");
        return;
      }
      finalCoverUrl = publicUrl;
    }
    const paragraphs = content
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const { error } = await supabaseInsert(
      "articles",
      {
        slug: activeSlug,
        title: title.trim(),
        summary: summary.trim(),
        content: paragraphs.length > 0 ? paragraphs : [summary.trim()],
        sport,
        category,
        league: league.trim() || "Genel",
        author: authSession.user.email?.split("@")[0] || "1pasabakar Editör",
        author_id: authSession.user.id,
        cover_url: finalCoverUrl || null,
        cover_alt: coverAlt.trim() || null,
        meta_title: metaTitle.trim() || null,
        meta_description: metaDescription.trim() || null,
        focus_keyword: focusKeyword.trim() || null,
        source_url: sourceUrl.trim() || null,
        accent_label: category.toUpperCase(),
        status: "draft",
        needs_review: true,
      },
      authSession.access_token
    );
    setPublishingId(null);
    if (error) {
      showToast(`Onaya gönderilemedi: ${error}`, "error");
      return;
    }
    resetArticleForm();
    showToast("Taslak kaydedildi ve admin onayına gönderildi!");
  };

  const handleEditLiveArticle = (art: EditableLiveArticle) => {
    setEditingArticleId(null);
    setTitle(art.title);
    setSlugManual(art.slug);
    setSummary(art.summary);
    setSport(art.sport);
    setCategory(art.category);
    setLeague(art.league);
    setCoverUrl(art.cover_url ?? "");
    setCoverAlt(art.cover_alt ?? "");
    setMetaTitle(art.meta_title ?? "");
    setMetaDescription(art.meta_description ?? "");
    setFocusKeyword(art.focus_keyword ?? "");
    setSourceUrl(art.source_url ?? "");
    setContent(Array.isArray(art.content) ? art.content.join("\n\n") : "");
    setTab("editor");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLiveRemoved = (slug: string, action: "deleted" | "unpublished") => {
    saveStore({
      ...store,
      articles:
        action === "deleted"
          ? store.articles.filter((x) => x.slug !== slug)
          : store.articles.map((x) =>
              x.slug === slug ? { ...x, syncedLive: false, status: "draft" } : x
            ),
    });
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
    setCoverAlt(art.coverAlt ?? "");
    setMetaTitle(art.metaTitle ?? "");
    setMetaDescription(art.metaDescription ?? "");
    setFocusKeyword(art.focusKeyword ?? "");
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
      coverAlt: coverAlt.trim() || undefined,
      metaTitle: metaTitle.trim() || undefined,
      metaDescription: metaDescription.trim() || undefined,
      focusKeyword: focusKeyword.trim() || undefined,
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

  // Giriş yapılmamışsa veya admin/editör yetkisi yoksa SADECE giriş kartını göster
  if (!authSession || !hasAccess) {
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
            { id: "editor", label: "Haber / Köşe Yazısı", icon: Feather, allowEditor: true },
            { id: "rss", label: "RSS Gündem Radarı", icon: Rss, allowEditor: true },
            { id: "matches", label: "Maç / Kupa", icon: CalendarDays, allowEditor: false },
            { id: "standings", label: "Puan Durumu", icon: Table2, allowEditor: false },
            { id: "transfer", label: "Transfer Radarı", icon: ArrowLeftRight, allowEditor: false },
            { id: "reels", label: "Reels / Shorts", icon: PlaySquare, allowEditor: false },
            { id: "poll", label: "Anket", icon: MessageSquareText, allowEditor: false },
            { id: "editors", label: "Editörler", icon: Users, allowEditor: false },
          ] as const
        )
          .filter((item) => isAdmin || item.allowEditor)
          .map((item) => {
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

            {/* SEO Meta Fields */}
            <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">
                Gelişmiş SEO Ayarları
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                  placeholder="Odak anahtar kelime (ör. süper lig derbi)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={coverAlt}
                  onChange={(e) => setCoverAlt(e.target.value)}
                  placeholder="Görsel alt yazısı (Google Görseller)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="Özel Google başlığı (boşsa haber başlığı kullanılır)"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
              <textarea
                rows={2}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Özel meta açıklama (100–160 karakter ideal, boşsa kısa özet kullanılır)"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleSaveArticle("draft")}
                className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--secondary)] cursor-pointer"
              >
                {editingArticleId ? "Taslağı Güncelle" : "Yerel Taslak Kaydet"}
              </button>
              <button
                type="button"
                disabled={publishingId === "editor-submit"}
                onClick={() => void handleSubmitDraftForReview()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--secondary)]/45 bg-[var(--secondary-soft)] px-5 py-2.5 text-xs font-bold text-[var(--secondary)] hover:bg-[var(--secondary)]/20 disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {publishingId === "editor-submit"
                    ? "Gönderiliyor..."
                    : isAdmin
                      ? "Taslak Olarak DB'ye Kaydet"
                      : "Admin Onayına Gönder"}
                </span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleSaveArticle("published")}
                  className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-extrabold text-[var(--on-primary)] hover:bg-[var(--primary-hover)] cursor-pointer"
                >
                  {editingArticleId ? "Güncelle & Listeye Al" : "Yayın Listesine Al"}
                </button>
              )}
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
                    {(metaTitle || title).trim() || "Başlık buraya gelecek"} | 1pasabakar
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {(metaDescription || summary).trim() ||
                      "Meta açıklama burada görünür. 120–160 karakter arası özgün bir özet Google tıklama oranını artırır."}
                  </p>
                </div>
                {coverUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={coverUrl}
                    alt={coverAlt || ""}
                    className="h-16 w-16 shrink-0 rounded-xl object-cover border border-[var(--border)]"
                  />
                )}
              </div>
            </section>

            <SeoScoreCard
              title={title}
              metaTitle={metaTitle}
              metaDescription={metaDescription || summary}
              slug={activeSlug}
              focusKeyword={focusKeyword}
              content={content}
              coverUrl={coverUrl}
              coverAlt={coverAlt}
            />

            {isAdmin && (
              <PendingReviewsPanel
                authSession={authSession}
                onNotify={showToast}
                onEditLive={handleEditLiveArticle}
                onLiveRemoved={handleLiveRemoved}
              />
            )}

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
                        {isAdmin && (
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
                        )}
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
                  className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <SportBadge sport={item.sport} compact />
                    <span className="truncate text-[11px] font-semibold text-[var(--text-muted)]">
                      {item.source}
                    </span>
                  </div>
                  <h3 className="mt-2 break-words font-display text-xl font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 break-words line-clamp-3 text-xs text-[var(--text-secondary)]">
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

      {/* TAB: Maç / Türkiye Kupası (Admin only) */}
      {isAdmin && tab === "matches" && (
        <MatchesAdminTab authSession={authSession} onNotify={showToast} />
      )}

      {/* TAB: Standings Editor (Admin only) */}
      {isAdmin && tab === "standings" && (
        <StandingsAdminTab authSession={authSession} onNotify={showToast} />
      )}

      {/* TAB: Transfer (Live Supabase, Admin only) */}
      {isAdmin && tab === "transfer" && (
        <TransferAdminTab authSession={authSession} onNotify={showToast} />
      )}

      {/* TAB: Reels / Shorts (Live Supabase + Auto-detect, Admin only) */}
      {isAdmin && tab === "reels" && (
        <ReelsAdminTab authSession={authSession} onNotify={showToast} />
      )}

      {/* TAB: Poll (Live Supabase + Hide/Show, Admin only) */}
      {isAdmin && tab === "poll" && (
        <PollAdminTab authSession={authSession} onNotify={showToast} />
      )}

      {/* TAB: Editors (Live Supabase Edge Function, Admin only) */}
      {isAdmin && tab === "editors" && (
        <EditorsAdminTab authSession={authSession} onNotify={showToast} />
      )}
    </div>
  );
}
