"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  Search,
  Plus,
  X,
  User,
  Compass,
  Layers,
  Bookmark,
  ChevronDown,
  Flame,
  Clock,
  Sparkles,
  TrendingUp,
  LayoutDashboard,
  Settings,
  LogOut,
  FolderOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const discoverMenuItems = [
  {
    label: "All software",
    desc: "Search and filter the full catalogue on The Hub.",
    href: "/discover",
    icon: Compass,
  },
  {
    label: "Popular this week",
    desc: "Most liked and bookmarked by the community.",
    href: "/popular",
    icon: Flame,
  },
  {
    label: "Latest launches",
    desc: "Fresh independent tools and apps published recently.",
    href: "/latest",
    icon: Clock,
  },
  {
    label: "Categories",
    desc: "Browse by craft, platform, and discipline.",
    href: "/categories",
    icon: Layers,
  },
  {
    label: "Collections",
    desc: "Editorially curated software showcases.",
    href: "/collections",
    icon: Bookmark,
  },
];

const navLinks = [
  { label: "Popular", href: "/popular", icon: TrendingUp },
  { label: "Latest", href: "/latest", icon: Clock },
  { label: "Categories", href: "/categories", icon: Layers },
  { label: "Collections", href: "/collections", icon: Bookmark },
];

export function HubLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5 group focus-visible:rounded-full", className)}
      aria-label="The Hub — Home"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-b from-[#45ACEB] to-[#248DD4] shadow-[0_6px_16px_-6px_rgba(36,141,212,0.55),inset_0_1px_0_rgba(255,255,255,0.6)] border border-[#1B73B0]/30 transition-transform duration-200 group-hover:scale-[1.03]">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-white"
        >
          <path
            d="M12 3L19.5 7.5V16.5L12 21L4.5 16.5V7.5L12 3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.92" />
          <path
            d="M12 3V9M19.5 7.5L14.6 10.5M4.5 7.5L9.4 10.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1.5 top-0.5 h-2.5 rounded-full bg-white/40 blur-[1px]"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[18px] font-bold tracking-[-0.03em] text-[#142D40]">
          The Hub
        </span>
      </span>
    </Link>
  );
}

export function Navbar({ onFocusSearch }: { onFocusSearch?: () => void }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [discoverOpen, setDiscoverOpen] = React.useState(false);
  const [accountOpen, setAccountOpen] = React.useState(false);
  const [signedInUser, setSignedInUser] = React.useState<{
    email: string;
    initials: string;
    username: string | null;
    displayName: string;
    avatarUrl: string | null;
    profileCompleted: boolean;
  } | null>(null);
  const [avatarFailed, setAvatarFailed] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const accountRef = React.useRef<HTMLDivElement>(null);
  const accountTriggerRef = React.useRef<HTMLButtonElement>(null);
  const accountMenuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setDiscoverOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("username, display_name, avatar_url, onboarding_completed_at")
          .eq("id", data.user.id)
          .maybeSingle();

        const meta = data.user.user_metadata ?? {};
        const displayName = String(
          profile?.display_name ||
            meta.full_name ||
            meta.name ||
            meta.user_name ||
            profile?.username ||
            data.user.email ||
            "Creator"
        );
        const avatarUrl =
          profile?.avatar_url || meta.avatar_url || meta.picture || null;

        setAvatarFailed(false);
        setSignedInUser({
          email: data.user.email ?? "Account",
          initials: displayName.slice(0, 2).toUpperCase(),
          username: profile?.username ?? null,
          displayName,
          avatarUrl,
          profileCompleted: Boolean(
            profile?.username && profile?.onboarding_completed_at
          ),
        });
      }
    });
  }, []);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDiscoverOpen(false);
        if (accountOpen) {
          setAccountOpen(false);
          accountTriggerRef.current?.focus();
        }
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setDiscoverOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(target)) {
        setAccountOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOutside);
    };
  }, [accountOpen]);

  const handleAccountMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      accountMenuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const handleSearchClick = () => {
    if (onFocusSearch) {
      onFocusSearch();
      return;
    }
    const el = document.getElementById("hero-search") ?? document.getElementById("discover-search");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => el.focus(), 250);
    } else {
      window.location.href = "/discover";
    }
  };

  return (
    <header className="pointer-events-none sticky top-0 z-40 w-full px-4 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Primary navigation"
        className={cn(
          "pointer-events-auto relative mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full px-4 py-2.5 sm:px-5 transition-all duration-300",
          scrolled
            ? "aero-glass shadow-[0_16px_40px_-16px_rgba(20,45,64,0.16)]"
            : "aero-glass-soft"
        )}
      >
        {/* Left: Logo */}
        <div className="flex items-center shrink-0">
          <HubLogo />
        </div>

        {/* Center: Primary Links + Discover Mega Menu (Desktop) */}
        <div
          ref={dropdownRef}
          className="hidden md:flex items-center gap-1 rounded-full bg-white/45 px-1.5 py-1 border border-[#D2E8F4]/70"
        >
          <div className="relative">
            <button
              type="button"
              onClick={() => setDiscoverOpen((v) => !v)}
              aria-expanded={discoverOpen}
              aria-haspopup="true"
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-[15px] font-medium transition-colors cursor-pointer",
                pathname === "/discover" || discoverOpen
                  ? "bg-white text-[#142D40] shadow-xs"
                  : "text-[#607789] hover:bg-white/85 hover:text-[#142D40]"
              )}
            >
              Discover
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  discoverOpen && "rotate-180"
                )}
              />
            </button>

            <AnimatePresence>
              {discoverOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="aero-glass absolute left-0 top-[calc(100%+14px)] z-50 w-[440px] rounded-[22px] bg-white/94 p-3 backdrop-blur-xl"
                >
                  <div className="grid gap-1">
                    {discoverMenuItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setDiscoverOpen(false)}
                          className="group flex items-start gap-3 rounded-[14px] px-3 py-2.5 transition-colors hover:bg-white/85"
                        >
                          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-[#D6E6F2] bg-white text-[#248DD4]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="font-display text-[14.5px] font-bold text-[#142D40] group-hover:text-[#248DD4]">
                              {item.label}
                            </p>
                            <p className="font-sans text-[13px] text-[#5C7487]">
                              {item.desc}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {navLinks.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-[14.5px] font-medium transition-colors whitespace-nowrap",
                  isActive
                    ? "bg-white text-[#142D40] shadow-xs"
                    : "text-[#607789] hover:bg-white/85 hover:text-[#142D40]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Right: Search, Submit, Dashboard / Sign in */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSearchClick}
            className="inline-flex h-9.5 items-center gap-2 rounded-full border border-[#D2E8F4] bg-white/65 px-3.5 font-sans text-sm font-medium text-[#607789] transition-colors hover:bg-white hover:text-[#142D40] cursor-pointer"
            aria-label="Jump to search"
          >
            <Search className="h-4 w-4 text-[#248DD4]" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden xl:inline-flex font-mono text-xs font-medium text-[#607789]">
              /
            </kbd>
          </button>

          <Button asChild variant="glass" size="sm" className="border-[#B9DDF2] bg-white/85 text-[#142D40]">
            <Link href="/submit">
              <Plus className="h-4 w-4 text-[#248DD4]" />
              Submit a Project
            </Link>
          </Button>

          <Link
            href="/dashboard"
            className="hidden xl:inline-flex h-9.5 items-center gap-1.5 rounded-full border border-[#D2E8F4] bg-white/70 px-3 text-sm font-medium text-[#5C7487] transition-colors hover:bg-white hover:text-[#142D40]"
          >
            <LayoutDashboard className="h-3.5 w-3.5 text-[#248DD4]" />
            Studio
          </Link>

          {signedInUser ? (
            <div ref={accountRef} className="relative">
              <button
                ref={accountTriggerRef}
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                aria-label="Account menu"
                className={cn(
                  "inline-flex h-9.5 items-center gap-2 rounded-full border border-[#D2E8F4] bg-white/80 pl-1.5 pr-3 text-sm font-medium text-[#142D40] transition-colors hover:bg-white cursor-pointer",
                  accountOpen && "bg-white ring-2 ring-[#248DD4]/20"
                )}
              >
                {signedInUser.avatarUrl && !avatarFailed ? (
                  <img
                    src={signedInUser.avatarUrl}
                    alt={signedInUser.displayName}
                    onError={() => setAvatarFailed(true)}
                    className="h-6.5 w-6.5 rounded-full object-cover border border-[#D2E8F4]"
                  />
                ) : (
                  <span className="flex h-6.5 w-6.5 items-center justify-center rounded-full bg-gradient-to-br from-[#59C7DF] to-[#248DD4] text-[11px] font-bold text-white">
                    {signedInUser.initials}
                  </span>
                )}
                <span>Account</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-[#607789] transition-transform duration-200",
                    accountOpen && "rotate-180"
                  )}
                />
              </button>

              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    ref={accountMenuRef}
                    role="menu"
                    aria-label="Account options"
                    onKeyDown={handleAccountMenuKeyDown}
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="aero-glass absolute right-0 top-[calc(100%+14px)] z-50 w-72 rounded-[20px] bg-white/94 p-2 backdrop-blur-xl shadow-[0_20px_50px_-15px_rgba(20,45,64,0.22)]"
                  >
                    <div className="flex items-center gap-3 border-b border-[#D2E8F4]/80 px-3 py-2.5">
                      {signedInUser.avatarUrl && !avatarFailed ? (
                        <img
                          src={signedInUser.avatarUrl}
                          alt={signedInUser.displayName}
                          onError={() => setAvatarFailed(true)}
                          className="h-9 w-9 shrink-0 rounded-full object-cover border border-[#D2E8F4]"
                        />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#59C7DF] to-[#248DD4] text-xs font-bold text-white">
                          {signedInUser.initials}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-[#142D40]">
                          {signedInUser.displayName}
                        </p>
                        <p className="truncate font-sans text-xs text-[#607789]">
                          {signedInUser.username ? `@${signedInUser.username}` : signedInUser.email}
                        </p>
                      </div>
                    </div>

                    <div className="mt-1.5 grid gap-0.5">
                      {signedInUser.profileCompleted && signedInUser.username ? (
                        <Link
                          role="menuitem"
                          href={`/u/${signedInUser.username}`}
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-[12px] px-3 py-2 text-sm font-medium text-[#142D40] transition-colors hover:bg-white/85 focus:bg-white/85 focus:outline-none"
                        >
                          <User className="h-4 w-4 text-[#248DD4]" />
                          View Public Profile
                        </Link>
                      ) : (
                        <Link
                          role="menuitem"
                          href="/onboarding"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-[12px] px-3 py-2 text-sm font-medium text-[#248DD4] transition-colors hover:bg-white/85 focus:bg-white/85 focus:outline-none"
                        >
                          <Sparkles className="h-4 w-4 text-[#248DD4]" />
                          Complete Your Profile
                        </Link>
                      )}
                      <Link
                        role="menuitem"
                        href="/dashboard"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-[12px] px-3 py-2 text-sm font-medium text-[#142D40] transition-colors hover:bg-white/85 focus:bg-white/85 focus:outline-none"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#248DD4]" />
                        Creator Studio
                      </Link>
                      <Link
                        role="menuitem"
                        href="/dashboard?tab=projects"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-[12px] px-3 py-2 text-sm font-medium text-[#142D40] transition-colors hover:bg-white/85 focus:bg-white/85 focus:outline-none"
                      >
                        <FolderOpen className="h-4 w-4 text-[#248DD4]" />
                        My Projects
                      </Link>
                      <Link
                        role="menuitem"
                        href="/dashboard?tab=saved"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-[12px] px-3 py-2 text-sm font-medium text-[#142D40] transition-colors hover:bg-white/85 focus:bg-white/85 focus:outline-none"
                      >
                        <Bookmark className="h-4 w-4 text-[#248DD4]" />
                        Saved Projects
                      </Link>
                      <Link
                        role="menuitem"
                        href="/settings/profile"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-[12px] px-3 py-2 text-sm font-medium text-[#142D40] transition-colors hover:bg-white/85 focus:bg-white/85 focus:outline-none"
                      >
                        <Settings className="h-4 w-4 text-[#248DD4]" />
                        Account Settings
                      </Link>
                    </div>
                    <div className="mt-1.5 border-t border-[#D2E8F4]/80 pt-1.5">
                      <form action="/auth/signout" method="post">
                        <button
                          role="menuitem"
                          type="submit"
                          className="flex w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-sm font-medium text-[#607789] transition-colors hover:bg-white/85 hover:text-[#142D40] focus:bg-white/85 focus:text-[#142D40] focus:outline-none cursor-pointer"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </form>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-9.5 items-center gap-2 rounded-full border border-[#D2E8F4] bg-white/80 pl-1.5 pr-3.5 text-sm font-medium text-[#142D40] transition-colors hover:bg-white"
            >
              <span className="flex h-6.5 w-6.5 items-center justify-center rounded-full bg-gradient-to-br from-[#59C7DF] to-[#248DD4] text-[11px] font-bold text-white">
                <User className="h-3.5 w-3.5" />
              </span>
              <span>Sign in</span>
            </Link>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={handleSearchClick}
            className="inline-flex h-9.5 w-9.5 items-center justify-center rounded-full border border-[#D2E8F4] bg-white/75 text-[#142D40]"
            aria-label="Search projects"
          >
            <Search className="h-4 w-4" />
          </button>

          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                className="inline-flex h-9.5 w-9.5 items-center justify-center rounded-full border border-[#D2E8F4] bg-white/80 text-[#142D40]"
                aria-label="Open menu"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-[#142D40]/20 backdrop-blur-sm" />
              <Dialog.Content className="fixed inset-x-4 top-4 z-50 rounded-3xl aero-glass p-5 shadow-2xl focus:outline-none">
                <div className="flex items-center justify-between pb-4 border-b border-[#D2E8F4]">
                  <HubLogo />
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D2E8F4] bg-white/80 text-[#142D40]"
                      aria-label="Close menu"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>
                <Dialog.Title className="sr-only">Navigation menu</Dialog.Title>
                <div className="mt-4 flex flex-col gap-1.5">
                  <Link
                    href="/discover"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-2xl px-3.5 py-3 text-base font-medium text-[#142D40] hover:bg-white/80"
                  >
                    <Compass className="h-4.5 w-4.5 text-[#248DD4]" />
                    Discover
                  </Link>
                  {navLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 rounded-2xl px-3.5 py-3 text-base font-medium text-[#142D40] hover:bg-white/80"
                      >
                        <Icon className="h-4.5 w-4.5 text-[#248DD4]" />
                        {item.label}
                      </Link>
                    );
                  })}
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-2xl px-3.5 py-3 text-base font-medium text-[#142D40] hover:bg-white/80"
                  >
                    <LayoutDashboard className="h-4.5 w-4.5 text-[#248DD4]" />
                    Creator Studio
                  </Link>
                </div>
                <div className="mt-5 pt-4 border-t border-[#D2E8F4] flex flex-col gap-2.5">
                  <Button
                    asChild
                    variant="primary"
                    size="md"
                    className="w-full justify-center"
                  >
                    <Link href="/submit" onClick={() => setMobileOpen(false)}>
                      <Plus className="h-4 w-4" />
                      Submit a Project
                    </Link>
                  </Button>
                  {signedInUser ? (
                    <>
                      <div className="flex items-center gap-3 rounded-2xl border border-[#D2E8F4] bg-white/75 px-3.5 py-2.5">
                        {signedInUser.avatarUrl && !avatarFailed ? (
                          <img
                            src={signedInUser.avatarUrl}
                            alt={signedInUser.displayName}
                            onError={() => setAvatarFailed(true)}
                            className="h-9 w-9 shrink-0 rounded-full object-cover border border-[#D2E8F4]"
                          />
                        ) : (
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#59C7DF] to-[#248DD4] text-xs font-bold text-white">
                            {signedInUser.initials}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-[#142D40]">
                            {signedInUser.displayName}
                          </p>
                          <p className="truncate font-sans text-xs text-[#607789]">
                            {signedInUser.username ? `@${signedInUser.username}` : signedInUser.email}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          asChild
                          variant="glass"
                          size="sm"
                          className="justify-center"
                        >
                          <Link href="/dashboard?tab=projects" onClick={() => setMobileOpen(false)}>
                            <FolderOpen className="h-4 w-4 text-[#248DD4]" />
                            My Projects
                          </Link>
                        </Button>
                        <Button
                          asChild
                          variant="glass"
                          size="sm"
                          className="justify-center"
                        >
                          <Link href="/dashboard?tab=saved" onClick={() => setMobileOpen(false)}>
                            <Bookmark className="h-4 w-4 text-[#248DD4]" />
                            Saved
                          </Link>
                        </Button>
                      </div>
                      <Button
                        asChild
                        variant="glass"
                        size="md"
                        className="w-full justify-center"
                      >
                        <Link
                          href={
                            signedInUser.profileCompleted && signedInUser.username
                              ? `/u/${signedInUser.username}`
                              : "/onboarding"
                          }
                          onClick={() => setMobileOpen(false)}
                        >
                          {signedInUser.profileCompleted && signedInUser.username ? (
                            <>
                              <User className="h-4 w-4 text-[#248DD4]" />
                              View Public Profile
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-4 w-4 text-[#248DD4]" />
                              Complete Your Profile
                            </>
                          )}
                        </Link>
                      </Button>
                      <Button
                        asChild
                        variant="glass"
                        size="md"
                        className="w-full justify-center"
                      >
                        <Link href="/settings/profile" onClick={() => setMobileOpen(false)}>
                          <Settings className="h-4 w-4 text-[#248DD4]" />
                          Account Settings
                        </Link>
                      </Button>
                      <form action="/auth/signout" method="post" className="w-full">
                        <Button
                          type="submit"
                          variant="glass"
                          size="md"
                          className="w-full justify-center"
                        >
                          <LogOut className="h-4 w-4 text-[#607789]" />
                          Sign Out
                        </Button>
                      </form>
                    </>
                  ) : (
                    <Button
                      asChild
                      variant="glass"
                      size="md"
                      className="w-full justify-center"
                    >
                      <Link href="/login" onClick={() => setMobileOpen(false)}>
                        <User className="h-4 w-4 text-[#248DD4]" />
                        Sign in
                      </Link>
                    </Button>
                  )}
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </nav>
    </header>
  );
}
