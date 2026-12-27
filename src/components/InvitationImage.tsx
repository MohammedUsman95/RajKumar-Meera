"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { ImageAsset } from "@/lib/assets";

interface InvitationImageProps {
  asset: ImageAsset;
  id?: string;
  priority?: boolean;
  revealOnView?: boolean;
  className?: string;
  children?: React.ReactNode;
  ariaLabel?: string;
}

export function InvitationImage({
  asset,
  id,
  priority = false,
  revealOnView = true,
  className = "",
  children,
  ariaLabel,
}: InvitationImageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hasError, setHasError] = useState(false);

  const shouldAnimate = revealOnView && !prefersReducedMotion;

  return (
    <motion.section
      id={id}
      aria-label={ariaLabel ?? asset.alt}
      className={`invitation-frame relative block w-full overflow-hidden bg-[#fbf2e6] ${className}`}
      style={{ aspectRatio: `${asset.width} / ${asset.height}` }}
      initial={shouldAnimate ? { opacity: 0.15 } : false}
      whileInView={shouldAnimate ? { opacity: 1 } : undefined}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {!hasError ? (
        <picture className="block h-full w-full">
          <source srcSet={asset.webpSrc} type="image/webp" />
          <img
            src={asset.src}
            alt={asset.alt}
            width={asset.width}
            height={asset.height}
            loading={priority ? "eager" : "lazy"}
            decoding={priority ? "sync" : "async"}
            fetchPriority={priority ? "high" : "auto"}
            draggable={false}
            onError={() => setHasError(true)}
            className="block h-full w-full select-none object-cover"
          />
        </picture>
      ) : (
        <div
          role="img"
          aria-label={asset.alt}
          className="flex h-full w-full flex-col items-center justify-center bg-[#fbf2e6] p-8 text-center text-[#6f1d22]"
        >
          <p className="font-script text-3xl text-[#6f1d22]">
            Meera &amp; Rajkumar
          </p>
          <p className="mt-3 font-serif-display text-base leading-relaxed text-[#6f1d22]/85">
            {asset.alt}
          </p>
        </div>
      )}

      {children}
    </motion.section>
  );
}
