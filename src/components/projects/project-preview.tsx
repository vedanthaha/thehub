"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ProjectPreviewProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function ProjectPreview({
  src,
  alt,
  className,
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw",
}: ProjectPreviewProps) {
  const [failed, setFailed] = React.useState(false);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-[#D2E8F4] bg-[#F5FBFE] select-none",
        className
      )}
    >
      {!failed ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          onError={() => setFailed(true)}
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.018]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#EAF6FC] p-6 text-center text-sm font-medium text-[#607789]">
          {alt}
        </div>
      )}
    </div>
  );
}
