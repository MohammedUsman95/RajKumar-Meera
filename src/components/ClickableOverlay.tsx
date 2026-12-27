"use client";

import React from "react";

interface ClickableOverlayProps {
  href: string;
  label: string;
  left: string;
  top: string;
  width: string;
  height: string;
  external?: boolean;
  roundedClass?: string;
  pressFeedback?: boolean;
}

export function ClickableOverlay({
  href,
  label,
  left,
  top,
  width,
  height,
  external = false,
  roundedClass = "rounded-full",
  pressFeedback = false,
}: ClickableOverlayProps) {
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      style={{ left, top, width, height }}
      className={`absolute z-30 block cursor-pointer ${roundedClass} transition-all duration-200 ease-out hover:bg-[#c8a258]/15 hover:ring-2 hover:ring-[#c8a258]/60 ${
        pressFeedback
          ? "active:scale-[0.96] active:bg-[#460e12]/25 active:shadow-inner"
          : "active:scale-[0.98] active:bg-[#c8a258]/25"
      } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8a258] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf2e6]`}
    >
      <span className="sr-only">{label}</span>
    </a>
  );
}
