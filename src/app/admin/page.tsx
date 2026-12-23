import type { Metadata } from "next";
import { AdminConsole } from "@/components/AdminConsole";
import { isSupabaseConfigured } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Yönetim",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <AdminConsole supabaseConfigured={isSupabaseConfigured()} />
    </div>
  );
}
