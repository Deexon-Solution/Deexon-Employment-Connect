"use client";

import { useEffect, useState, type ReactNode } from "react";

import { cn } from "@/components/ui/cn";

/** How far the page must scroll before the bar casts a deeper shadow. */
const SCROLL_SHADOW_AT = 8;

/**
 * Floating top bar used on every page. It sits a little below the top edge,
 * stays on screen while scrolling, and lifts slightly once the page moves.
 */
export function FloatingHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > SCROLL_SHADOW_AT);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={cn(
          "relative mx-auto max-w-[1320px] rounded-[30px] border border-border/70",
          "bg-surface-raised/85 backdrop-blur-xl backdrop-saturate-150",
          "transition-shadow duration-300",
          isScrolled
            ? "shadow-[0_10px_34px_rgb(21_20_19/0.12)]"
            : "shadow-[0_2px_10px_rgb(21_20_19/0.05)]",
          className,
        )}
      >
        {children}
      </div>
    </header>
  );
}
