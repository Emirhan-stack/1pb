const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function getSupabaseStatus() {
  return {
    configured: isSupabaseConfigured(),
    urlHost: SUPABASE_URL ? SUPABASE_URL.replace(/^https?:\/\//, "") : null,
  };
}

export async function supabaseSelect<T>(
  table: string,
  query = "select=*&limit=50",
  revalidateSeconds = 30
): Promise<{ data: T[] | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase anahtarları henüz tanımlı değil." };
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      ...(revalidateSeconds > 0
        ? { next: { revalidate: revalidateSeconds } }
        : { cache: "no-store" as const }),
    });

    if (!res.ok) {
      return { data: null, error: `Supabase HTTP ${res.status}` };
    }
    const data = (await res.json()) as T[];
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Bağlantı hatası",
    };
  }
}

/** data:image/... base64 görselini Supabase Storage `article-covers` bucket'ına yükler ve public URL döner. */
export async function supabaseUploadCoverDataUrl(
  dataUrl: string,
  slug: string,
  accessToken: string
): Promise<{ publicUrl: string | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { publicUrl: null, error: "Supabase anahtarları tanımlı değil." };
  }

  try {
    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return { publicUrl: null, error: "Görsel formatı geçersiz." };
    }
    const contentType = match[1];
    const ext = contentType.includes("png")
      ? "png"
      : contentType.includes("webp")
        ? "webp"
        : "jpg";
    const binaryStr = atob(match[2]);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    const filePath = `${slug || "haber"}-${Date.now()}.${ext}`;

    const res = await fetch(
      `${SUPABASE_URL}/storage/v1/object/article-covers/${filePath}`,
      {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": contentType,
          "x-upsert": "true",
        },
        body: bytes,
      }
    );

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return {
        publicUrl: null,
        error: `Görsel yükleme hatası (${res.status})${body ? `: ${body.slice(0, 120)}` : ""}`,
      };
    }

    return {
      publicUrl: `${SUPABASE_URL}/storage/v1/object/public/article-covers/${filePath}`,
      error: null,
    };
  } catch (err) {
    return {
      publicUrl: null,
      error: err instanceof Error ? err.message : "Görsel yüklenemedi.",
    };
  }
}

export async function supabaseInsert<T>(
  table: string,
  payload: Record<string, unknown>,
  accessToken: string
): Promise<{ data: T | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { data: null, error: "Supabase anahtarları henüz tanımlı değil." };
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=slug`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
        Prefer: "return=representation,resolution=merge-duplicates",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return {
        data: null,
        error: `Supabase HTTP ${res.status}${body ? `: ${body.slice(0, 140)}` : ""}`,
      };
    }
    const rows = (await res.json()) as T[];
    return { data: rows[0] ?? null, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Yazma hatası",
    };
  }
}

export interface SupabaseAuthSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: {
    id: string;
    email?: string;
    app_metadata?: {
      role?: string;
    };
  };
}

/** E-posta + şifre ile Supabase Auth oturumu açar (yalnızca publishable key ile). */
export async function supabaseSignInWithPassword(
  email: string,
  password: string
): Promise<{ session: SupabaseAuthSession | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { session: null, error: "Supabase bağlantısı tanımlı değil." };
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ email, password }),
      }
    );

    const json = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      user?: SupabaseAuthSession["user"];
      error_description?: string;
      msg?: string;
    };

    if (!res.ok || !json.access_token || !json.user) {
      return {
        session: null,
        error: json.error_description || json.msg || "Giriş başarısız.",
      };
    }

    return {
      session: {
        access_token: json.access_token,
        refresh_token: json.refresh_token ?? "",
        expires_at: Date.now() + (json.expires_in ?? 3600) * 1000,
        user: json.user,
      },
      error: null,
    };
  } catch (err) {
    return {
      session: null,
      error: err instanceof Error ? err.message : "Giriş bağlantı hatası.",
    };
  }
}
