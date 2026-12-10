import * as React from "react";
import { cn } from "@/lib/utils";

export function SectionEyebrow({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-1.5 font-sans text-[13px] font-medium tracking-[0.02em] text-[#248DD4]",
        className
      )}
    >
      {children}
    </p>
  );
}

export function SectionHeading({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <h2
      className={cn(
        "font-display text-[28px] font-bold leading-[1.15] tracking-[-0.026em] text-[#142D40] sm:text-[34px]",
        className
      )}
    >
      {children}
    </h2>
  );
}

export function BodyText({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <p
      className={cn(
        "font-sans text-[16px] leading-[1.64] text-[#5C7487] sm:text-[17px]",
        className
      )}
    >
      {children}
    </p>
  );
}

export function MetaRow({
  items,
  className,
}: {
  items: React.ReactNode[];
  className?: string;
}) {
  const valid = items.filter((item) => item !== null && item !== undefined && item !== false);
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-[14px] text-[#5C7487] tabular-nums",
        className
      )}
    >
      {valid.map((item, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 && (
            <span aria-hidden="true" className="text-[#B7D4E6]">
              ·
            </span>
          )}
          <span className="inline-flex items-center gap-1">{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
}
