"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { getAnonClient } from "@/lib/supabase/client";

export default function AdminAuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function completeAuth() {
      try {
        let accessToken: string | null = null;

        // 1. Check URL fragment (#access_token=...) from Supabase magic link
        if (typeof window !== "undefined" && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          accessToken = hashParams.get("access_token");
        }

        // 2. Check ?code=... query param (PKCE flow)
        if (!accessToken && typeof window !== "undefined") {
          const searchParams = new URLSearchParams(window.location.search);
          const code = searchParams.get("code");
          if (code) {
            const supabase = getAnonClient();
            const { data, error: exchangeErr } =
              await supabase.auth.exchangeCodeForSession(code);
            if (!exchangeErr && data?.session?.access_token) {
              accessToken = data.session.access_token;
            }
          }
        }

        if (!accessToken) {
          if (!cancelled) {
            setError("Invalid or expired sign-in link. Please request a fresh link.");
          }
          return;
        }

        const res = await fetch("/api/admin/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessToken }),
        });

        const json = await res.json();
        if (!res.ok || !json.ok) {
          if (!cancelled) {
            setError(json?.error?.message || "Verification failed.");
          }
          return;
        }

        router.replace("/admin");
        router.refresh();
      } catch {
        if (!cancelled) {
          setError("Authentication callback failed. Please try logging in again.");
        }
      }
    }

    completeAuth();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="min-h-screen bg-[#0B2540] flex items-center justify-center p-4 text-white">
      <div className="max-w-md w-full bg-white text-slate-800 rounded-3xl p-8 shadow-2xl text-center">
        {error ? (
          <>
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-black text-[#0B2540]">Sign-In Failed</h1>
            <p className="text-sm text-slate-600 mt-2">{error}</p>
            <Link
              href="/admin/login"
              className="mt-6 inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#0B2540] text-white text-sm font-bold hover:bg-[#163A5C] transition-colors"
            >
              Back to Admin Login
            </Link>
          </>
        ) : (
          <>
            <div className="w-12 h-12 rounded-2xl bg-[#EBF6FE] text-[#0E5E99] flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-black text-[#0B2540]">
              Verifying Admin Session
            </h1>
            <p className="text-sm text-slate-600 mt-2 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#38A8F5]" />
              <span>Signing you in securely...</span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
