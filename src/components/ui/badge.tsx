import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Tier A: Category Label
 * Subtle tinted background, compact rectangular shape (6-8px radius), no heavy borders.
 */
export function CategoryLabel({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[7px] bg-[#E8F4FB] px-2.5 py-1 font-sans text-[13px] font-medium leading-none text-[#1B6CA8]",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export type StatusTone = "open-source" | "featured" | "verified" | "neutral";

const statusTones: Record<StatusTone, { bg: string; dot: string }> = {
  "open-source": {
    bg: "bg-[#ECF7EB] text-[#2F6D2A]",
    dot: "bg-[#71B96A]",
  },
  featured: {
    bg: "bg-[#E6F4FA] text-[#17688A]",
    dot: "bg-[#59C7DF]",
  },
  verified: {
    bg: "bg-[#E8F4FB] text-[#1B6CA8]",
    dot: "bg-[#248DD4]",
  },
  neutral: {
    bg: "bg-[#F1F6FA] text-[#4E6577]",
    dot: "bg-[#607789]",
  },
};

/**
 * Tier B: Status Badge
 * Restrained colour system with compact rectangular shape (6-8px radius).
 */
export function StatusBadge({
  tone = "neutral",
  showDot = false,
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: StatusTone;
  showDot?: boolean;
}) {
  const styles = statusTones[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 font-sans text-[13px] font-medium leading-none",
        styles.bg,
        className
      )}
      {...props}
    >
      {showDot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full shrink-0", styles.dot)}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
