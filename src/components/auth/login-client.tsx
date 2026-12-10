"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, AlertCircle, LogOut, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { HubLogo } from "@/components/layout/navbar";

type OAuthProvider = "google" | "github" | "apple";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
    </svg>
  );
}

interface LoginClientProps {
  supabaseConfigured: boolean;
  existingEmail?: string | null;
  initialError?: string | null;
  nextPath: string;
}

export function LoginClient({
  supabaseConfigured,
  existingEmail,
  initialError,
  nextPath,
}: LoginClientProps) {
  const [loadingProvider, setLoadingProvider] = React.useState<OAuthProvider | null>(null);
  const [error, setError] = React.useState<string | null>(initialError ?? null);

  const handleOAuth = async (provider: OAuthProvider) => {
    setError(null);
    if (!supabaseConfigured) {
      setError(
        "Supabase credentials are not configured yet. See docs/SUPABASE_SETUP.md to enable OAuth sign-in."
      );
      return;
    }

    setLoadingProvider(provider);
    try {
      const supabase = createClient();
      const callbackUrl = new URL("/auth/callback", window.location.origin);
      if (nextPath && nextPath.startsWith("/")) {
        callbackUrl.searchParams.set("next", nextPath);
      }

      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: callbackUrl.toString(),
        },
      });

      if (oauthError) {
        setError(oauthError.message);
        setLoadingProvider(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to start authentication."
      );
      setLoadingProvider(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <HubLogo />
        </div>

        <div className="aero-glass rounded-[24px] p-7 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <h1 className="font-display text-[28px] font-bold tracking-[-0.025em] text-[#142D40]">
              {existingEmail ? "You are signed in" : "Sign in to The Hub"}
            </h1>
            <p className="font-sans text-[15px] text-[#5C7487]">
              {existingEmail
                ? `Active session for ${existingEmail}`
                : "Publish software, manage releases, and save projects you love."}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#E5B8B2] bg-[#FDF0EE] p-3.5 font-sans text-[13.5px] text-[#9A3A2E]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!supabaseConfigured && (
            <div className="rounded-xl border border-[#D6E6F2] bg-[#F5FBFE] p-3.5 font-sans text-[13px] leading-relaxed text-[#455E72]">
              <strong className="font-semibold text-[#142D40]">Setup required:</strong>{" "}
              Add <code className="font-mono text-[12px]">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
              and <code className="font-mono text-[12px]">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>{" "}
              to <code className="font-mono text-[12px]">.env.local</code> and configure Google and GitHub OAuth in Supabase.
            </div>
          )}

          {existingEmail ? (
            <div className="space-y-3">
              <Button asChild variant="primary" size="lg" className="w-full justify-center">
                <Link href="/dashboard">
                  Open Creator Studio
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <form action="/auth/signout" method="post">
                <Button
                  type="submit"
                  variant="outline"
                  size="md"
                  className="w-full justify-center"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </Button>
              </form>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                disabled={loadingProvider !== null}
                onClick={() => handleOAuth("google")}
                className="flex h-11.5 w-full items-center justify-center gap-3 rounded-[12px] border border-[#D6E6F2] bg-white px-4 font-sans text-[15px] font-medium text-[#142D40] shadow-xs transition-all hover:bg-[#F8FBFE] hover:border-[#BCD7EA] disabled:opacity-60 cursor-pointer"
              >
                {loadingProvider === "google" ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin text-[#248DD4]" />
                ) : (
                  <GoogleIcon />
                )}
                Continue with Google
              </button>

              <button
                type="button"
                disabled={loadingProvider !== null}
                onClick={() => handleOAuth("github")}
                className="flex h-11.5 w-full items-center justify-center gap-3 rounded-[12px] border border-[#142D40] bg-[#142D40] px-4 font-sans text-[15px] font-medium text-white shadow-xs transition-all hover:bg-[#1C3C54] disabled:opacity-60 cursor-pointer"
              >
                {loadingProvider === "github" ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                ) : (
                  <GitHubIcon />
                )}
                Continue with GitHub
              </button>

              <button
                type="button"
                disabled={loadingProvider !== null}
                onClick={() => handleOAuth("apple")}
                className="flex h-11.5 w-full items-center justify-center gap-3 rounded-[12px] border border-[#D6E6F2] bg-white px-4 font-sans text-[15px] font-medium text-[#142D40] shadow-xs transition-all hover:bg-[#F8FBFE] hover:border-[#BCD7EA] disabled:opacity-60 cursor-pointer"
              >
                {loadingProvider === "apple" ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin text-[#248DD4]" />
                ) : (
                  <AppleIcon />
                )}
                Continue with Apple
              </button>
            </div>
          )}

          <p className="text-center font-sans text-[13px] text-[#5C7487]">
            By continuing, you agree to The Hub&apos;s community guidelines and
            safety standards.
          </p>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="font-sans text-[14px] font-medium text-[#5C7487] hover:text-[#142D40]"
          >
            ← Back to The Hub
          </Link>
        </div>
      </div>
    </div>
  );
}
