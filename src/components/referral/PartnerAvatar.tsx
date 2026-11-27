"use client";

import Image from "next/image";
import { useState } from "react";
import { User } from "lucide-react";

function getInitials(name?: string) {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function PartnerAvatar({
  src,
  size = 28,
  name,
  className = "",
}: {
  src?: string;
  size?: number;
  name?: string;
  className?: string;
}) {
  const [failedImage, setFailedImage] = useState<string>();
  const initials = getInitials(name);

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.38)) }}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold tracking-tight select-none ${
        src && src !== failedImage
          ? "bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-neutral-400"
          : initials
            ? "bg-gradient-to-br from-[#0e5257] to-[#072732] text-teal-100"
            : "bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-neutral-400"
      } ${className}`}
    >
      {src && src !== failedImage ? (
        <Image
          src={src}
          width={size}
          height={size}
          alt=""
          unoptimized
          referrerPolicy="no-referrer"
          onError={() => setFailedImage(src)}
          className="size-full object-cover"
        />
      ) : initials ? (
        <span>{initials}</span>
      ) : (
        <User className="size-1/2" />
      )}
    </span>
  );
}
