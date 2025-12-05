"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loading } from "@/components";
import {
  exchangeCodeForTokens,
  saveToStorage,
  STORAGE_KEYS,
} from "@/lib/strava";

function CallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    const errorParam = searchParams.get("error");

    if (errorParam) {
      setError("Authorization was denied. Please try again.");
      setTimeout(() => router.push("/"), 3000);
      return;
    }

    if (!code) {
      setError("No authorization code received.");
      setTimeout(() => router.push("/"), 3000);
      return;
    }

    // Exchange code for tokens
    exchangeCodeForTokens(code)
      .then((tokens) => {
        saveToStorage(STORAGE_KEYS.tokens, {
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
          expires_at: tokens.expires_at,
        });
        if (tokens.athlete) {
          saveToStorage(STORAGE_KEYS.athlete, tokens.athlete);
        }
        router.push("/wrapped");
      })
      .catch((err) => {
        console.error("Token exchange failed:", err);
        setError("Failed to authenticate with Strava. Please try again.");
        setTimeout(() => router.push("/"), 3000);
      });
  }, [searchParams, router]);

  if (error) {
    return (
      <div style={{ textAlign: "center", padding: "2rem" }}>
        <p style={{ color: "var(--accent-error)", marginBottom: "1rem" }}>
          {error}
        </p>
        <p style={{ color: "var(--text-muted)" }}>
          Redirecting to home page...
        </p>
      </div>
    );
  }

  return <Loading text="Connecting to Strava..." />;
}

export default function CallbackPage() {
  return (
    <Suspense fallback={<Loading text="Loading..." />}>
      <CallbackContent />
    </Suspense>
  );
}
