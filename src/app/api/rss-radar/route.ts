import { NextRequest, NextResponse } from "next/server";

export interface RssDraftItem {
  id: string;
  sourceId: string;
  source: string;
  title: string;
  summary: string;
  link: string;
  imageUrl?: string;
  pubDate: string;
  sport: "futbol" | "basketbol" | "voleybol";
}

export interface RssSourceMeta {
  id: string;
  label: string;
  sport: "futbol" | "basketbol" | "voleybol" | "tumu";
  kind: "direct" | "gnews";
  url: string;
}

// Tüm URL'ler canlı olarak HTTP 200 XML doğrulamasından geçmiştir (SSRF korumalı sabit liste).
export const RSS_SOURCES: RssSourceMeta[] = [
  ...(process.env.YOUTUBE_CHANNEL_RSS_URL?.startsWith(
    "https://www.youtube.com/feeds/videos.xml"
  )
    ? [
        {
          id: "youtube",
          label: "1pasabakartv YouTube",
          sport: "tumu" as const,
          kind: "direct" as const,
          url: process.env.YOUTUBE_CHANNEL_RSS_URL,
        },
      ]
    : []),
  {
    id: "ntvspor-futbol",
    label: "NTV Spor Futbol",
    sport: "futbol",
    kind: "direct",
    url: "https://www.ntvspor.net/rss/kategori/futbol",
  },
  {
    id: "ntvspor-basketbol",
    label: "NTV Spor Basketbol",
    sport: "basketbol",
    kind: "direct",
    url: "https://www.ntvspor.net/rss/kategori/basketbol",
  },
  {
    id: "ntvspor-voleybol",
    label: "NTV Spor Voleybol",
    sport: "voleybol",
    kind: "direct",
    url: "https://www.ntvspor.net/rss/kategori/voleybol",
  },
  {
    id: "mackolik",
    label: "Maçkolik",
    sport: "futbol",
    kind: "gnews",
    url: "https://news.google.com/rss/search?q=site:mackolik.com&hl=tr&gl=TR&ceid=TR:tr",
  },
  {
    id: "transfermarkt",
    label: "Transfermarkt TR",
    sport: "futbol",
    kind: "gnews",
    url: "https://news.google.com/rss/search?q=site:transfermarkt.com.tr&hl=tr&gl=TR&ceid=TR:tr",
  },
  {
    id: "fanatik",
    label: "Fanatik",
    sport: "futbol",
    kind: "gnews",
    url: "https://news.google.com/rss/search?q=site:fanatik.com.tr&hl=tr&gl=TR&ceid=TR:tr",
  },
  {
    id: "fotomac",
    label: "Fotomaç",
    sport: "futbol",
    kind: "direct",
    url: "https://www.fotomac.com.tr/rss/anasayfa.xml",
  },
  {
    id: "aspor",
    label: "A Spor",
    sport: "futbol",
    kind: "direct",
    url: "https://www.aspor.com.tr/rss/anasayfa.xml",
  },
  {
    id: "hurriyet",
    label: "Hürriyet Spor",
    sport: "futbol",
    kind: "direct",
    url: "https://www.hurriyet.com.tr/rss/spor",
  },
  {
    id: "haberturk",
    label: "Habertürk Spor",
    sport: "futbol",
    kind: "direct",
    url: "https://www.haberturk.com/rss/spor.xml",
  },
  {
    id: "eurohoops",
    label: "Eurohoops TR",
    sport: "basketbol",
    kind: "direct",
    url: "https://www.eurohoops.net/tr/feed/",
  },
  {
    id: "433",
    label: "433 (Global)",
    sport: "futbol",
    kind: "gnews",
    url: "https://news.google.com/rss/search?q=433+football&hl=en-US&gl=US&ceid=US:en",
  },
  {
    id: "samiyen",
    label: "Samiyen Haber (Anılanlar)",
    sport: "futbol",
    kind: "gnews",
    url: "https://news.google.com/rss/search?q=%22Samiyen+Haber%22&hl=tr&gl=TR&ceid=TR:tr",
  },
  {
    id: "nexus",
    label: "Nexus Sports (Anılanlar)",
    sport: "futbol",
    kind: "gnews",
    url: "https://news.google.com/rss/search?q=%22Nexus+Sports%22+transfer&hl=tr&gl=TR&ceid=TR:tr",
  },
  {
    id: "bbc",
    label: "BBC Sport Football",
    sport: "futbol",
    kind: "direct",
    url: "https://feeds.bbci.co.uk/sport/football/rss.xml",
  },
];

const FALLBACK_DRAFTS: RssDraftItem[] = [
  {
    id: "radar-demo-1",
    sourceId: "transfermarkt",
    source: "Gündem Radarı (Örnek)",
    title: "Avrupa Liglerinde Ara Transfer Penceresi Hareketliliği Başlıyor",
    summary:
      "Bu başlık sadece fikir/taslak amaçlıdır — kendi özgün 1pasabakar analizini ve başlığını yazıp yayınla.",
    link: "https://www.transfermarkt.com.tr/",
    pubDate: new Date().toISOString(),
    sport: "futbol",
  },
  {
    id: "radar-demo-2",
    sourceId: "eurohoops",
    source: "Gündem Radarı (Örnek)",
    title: "EuroLeague Çift Maç Haftası: Savunma Verimliliği Öne Çıkıyor",
    summary:
      "Türk ekiplerinin fikstür yoğunluğu ve rotasyon dengesi üzerine özgün maç önü dosyası hazırlanabilir.",
    link: "https://www.eurohoops.net/tr/",
    pubDate: new Date().toISOString(),
    sport: "basketbol",
  },
  {
    id: "radar-demo-3",
    sourceId: "ntvspor-voleybol",
    source: "Gündem Radarı (Örnek)",
    title: "Sultanlar Ligi Haftanın En İyi Blok ve Servis İstatistikleri",
    summary:
      "Haftanın öne çıkan set performanslarını kısa veri kartı + köşe yorumu olarak paylaşmak SEO için çok güçlü.",
    link: "https://www.ntvspor.net/voleybol",
    pubDate: new Date().toISOString(),
    sport: "voleybol",
  },
];

function decodeEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    });
}

function stripTags(input: string): string {
  const cdata = input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  // Önce HTML entity'leri çöz (Google News RSS escaped <a href> gönderiyor), sonra tag'leri sil
  const decoded = decodeEntities(decodeEntities(cdata));
  return decoded
    .replace(/<[^>]*>/g, " ")
    .replace(/\bThe post\b[\s\S]*?\bappeared first on\b[\s\S]*$/i, "")
    .replace(/https?:\/\/news\.google\.com\/\S+/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanTitle(rawTitle: string): string {
  return rawTitle
    .replace(/\s*[-–|]\s*(Transfermarkt|Fanatik|Mackolik\.com|Maçkolik|NTV Spor|Fotomaç|A Spor|Hürriyet|Habertürk|BBC Sport)\s*$/i, "")
    .trim();
}

function isNoiseItem(title: string, link: string): boolean {
  const t = title.toLocaleLowerCase("tr-TR");
  const l = link.toLowerCase();
  if (t.includes(", forum,") || l.includes("/forum/")) return true;
  if (title.length < 12) return true;
  return false;
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? stripTags(match[1]) : "";
}

function extractImage(block: string): string | undefined {
  const media =
    block.match(/<media:content[^>]*url="([^"]+)"/i)?.[1] ||
    block.match(/<enclosure[^>]*url="([^"]+)"[^>]*type="image/i)?.[1] ||
    block.match(/<media:thumbnail[^>]*url="([^"]+)"/i)?.[1] ||
    block.match(/<image>(https?:\/\/[^<]+)<\/image>/i)?.[1];
  return media && media.startsWith("https://") ? media : undefined;
}

function parseFeedXml(
  xml: string,
  meta: RssSourceMeta,
  perFeedLimit: number
): RssDraftItem[] {
  const items: RssDraftItem[] = [];
  const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/(item|entry)>/gi) ?? [];
  const resolvedSport = meta.sport === "tumu" ? "futbol" : meta.sport;

  for (const [idx, block] of blocks.slice(0, perFeedLimit * 2).entries()) {
    if (items.length >= perFeedLimit) break;

    const rawTitle = extractTag(block, "title");
    const title = cleanTitle(rawTitle);
    const rawLink =
      extractTag(block, "link") ||
      block.match(/<link[^>]*href="([^"]+)"/i)?.[1] ||
      "";
    if (!title || isNoiseItem(rawTitle, rawLink)) continue;

    const rawSummary =
      extractTag(block, "description") ||
      extractTag(block, "summary") ||
      extractTag(block, "media:description") ||
      "";
    // Google News RSS özet yerine sadece başlık kopyasını koyuyor — temiz mesaj göster
    const summaryIsDuplicate =
      !rawSummary ||
      rawSummary.length < 15 ||
      rawSummary.toLowerCase().includes(title.slice(0, 28).toLowerCase());
    const summary = summaryIsDuplicate
      ? `${meta.label} gündem başlığı — kaynağı açıp kendi cümlelerinle özgünleştir.`
      : rawSummary.slice(0, 220);

    const pubDate =
      extractTag(block, "pubDate") ||
      extractTag(block, "updated") ||
      extractTag(block, "published") ||
      new Date().toISOString();

    items.push({
      id: `${meta.id}-${idx}-${title.slice(0, 14)}`,
      sourceId: meta.id,
      source: meta.label,
      title,
      summary,
      link: rawLink,
      imageUrl: extractImage(block),
      pubDate,
      sport: resolvedSport,
    });
  }

  return items;
}

export async function GET(request: NextRequest) {
  const sourceParam = request.nextUrl.searchParams.get("source") || "all";

  const selectedFeeds =
    sourceParam === "all"
      ? RSS_SOURCES.filter((f) =>
          [
            "ntvspor-futbol",
            "ntvspor-basketbol",
            "ntvspor-voleybol",
            "mackolik",
            "transfermarkt",
            "fanatik",
            "eurohoops",
            "fotomac",
            "haberturk",
            "433",
          ].includes(f.id)
        )
      : RSS_SOURCES.filter((f) => f.id === sourceParam);

  const perFeedLimit = sourceParam === "all" ? 3 : 10;

  const results = await Promise.allSettled(
    selectedFeeds.map(async (feed) => {
      const res = await fetch(feed.url, {
        signal: AbortSignal.timeout(5500),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; 1pasabakar-RSS-Radar/1.0)",
        },
        next: { revalidate: 600 },
      });
      if (!res.ok) return [];
      const xml = await res.text();
      return parseFeedXml(xml, feed, perFeedLimit);
    })
  );

  const collected: RssDraftItem[] = [];
  for (const r of results) {
    if (r.status === "fulfilled" && r.value.length > 0) {
      collected.push(...r.value);
    }
  }

  collected.sort((a, b) => {
    const ta = Date.parse(a.pubDate);
    const tb = Date.parse(b.pubDate);
    if (Number.isNaN(ta) || Number.isNaN(tb)) return 0;
    return tb - ta;
  });

  const liveFetched = collected.length > 0;

  return NextResponse.json({
    mode: liveFetched ? "live" : "fallback",
    source: sourceParam,
    availableSources: RSS_SOURCES.map(({ id, label, sport, kind }) => ({
      id,
      label,
      sport,
      kind,
    })),
    note: liveFetched
      ? `${collected.length} güncel başlık çekildi. Kopya içerik riski almamak için yalnızca taslak olarak kullanıp 1pasabakar diliyle özgünleştirin.`
      : "Seçilen RSS kaynağından şu an yanıt alınamadığı için örnek başlıklar gösteriliyor.",
    items: liveFetched ? collected : FALLBACK_DRAFTS,
  });
}
