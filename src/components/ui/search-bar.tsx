"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  onSubmit?: () => void;
}

export function SearchBar({
  id = "hero-search",
  value,
  onChange,
  placeholder = "Search apps, CLI tools, GitHub repos, or makers...",
  className,
  onSubmit,
}: SearchBarProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className={cn(
        "aero-glass flex items-center gap-3 rounded-2xl px-4 py-2 transition-all focus-within:border-[#248DD4] focus-within:shadow-[0_16px_40px_-14px_rgba(36,141,212,0.22)]",
        className
      )}
      role="search"
    >
      <Search className="h-5 w-5 shrink-0 text-[#248DD4]" aria-hidden="true" />
      <label htmlFor={id} className="sr-only">
        Search projects
      </label>
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent py-1.5 font-sans text-[16px] text-[#142D40] placeholder:text-[#607789]/85 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#EAF6FC] text-[#607789] hover:text-[#142D40] cursor-pointer"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        <kbd className="hidden sm:inline-flex shrink-0 items-center font-sans text-xs font-medium text-[#607789]">
          /
        </kbd>
      )}
    </form>
  );
}
