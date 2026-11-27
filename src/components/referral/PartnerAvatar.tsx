"use client";

import Image from "next/image";
import { useState } from "react";
import { User } from "lucide-react";

export function PartnerAvatar({ src, size = 28 }: { src?: string; size?: number }) {
  const [failedImage, setFailedImage] = useState<string>();

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-neutral-400"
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
      ) : (
        <User className="size-1/2" />
      )}
    </span>
  );
}
