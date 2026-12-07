"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

import { Loader2 } from "lucide-react";

import { cn } from "./cn";

export type ButtonVariant =
  "primary" | "gold" | "outline" | "ghost" | "danger" | "danger-solid" | "pill" | "pill-outline";
type ButtonSize = "md" | "icon";

function buttonClasses(variant: ButtonVariant, className?: string, size: ButtonSize = "md") {
  const isPill = variant === "pill" || variant === "pill-outline";
  const shape =
    size === "icon"
      ? variant === "pill-outline"
        ? "rounded-full"
        : "rounded-none"
      : isPill
        ? "rounded-full"
        : "rounded-none";
  const dimensions =
    size === "icon"
      ? "size-11 min-h-11 p-0"
      : variant === "ghost"
        ? "min-h-11 px-0 label-caps"
        : isPill
          ? "min-h-12 px-7 text-sm font-semibold normal-case tracking-normal"
          : "min-h-[50px] px-5 label-caps";

  return cn(
    "inline-flex items-center justify-center gap-2 transition-colors disabled:cursor-not-allowed",
    shape,
    dimensions,
    variant === "primary" && "bg-ink text-white hover:bg-[#2E2E31]",
    variant === "primary" && "disabled:bg-border disabled:text-[#4A4A4E]",
    variant === "primary" && "disabled:hover:bg-border disabled:hover:text-[#4A4A4E]",
    variant === "gold" && "bg-accent text-ink hover:bg-accent-hover",
    variant === "gold" && "disabled:bg-border disabled:text-[#4A4A4E]",
    variant === "gold" && "disabled:hover:bg-border disabled:hover:text-[#4A4A4E]",
    variant === "outline" &&
      "border border-ink bg-transparent text-ink hover:bg-ink hover:text-white",
    variant === "outline" && "disabled:border-border disabled:bg-transparent disabled:text-muted",
    variant === "outline" && "disabled:hover:bg-transparent disabled:hover:text-muted",
    variant === "ghost" && "text-ink hover:underline hover:underline-offset-[5px]",
    variant === "ghost" && "disabled:text-muted disabled:hover:no-underline",
    variant === "ghost" && "disabled:hover:text-muted",
    variant === "danger" &&
      "border border-danger bg-transparent text-danger hover:bg-danger hover:text-white",
    variant === "danger" && "disabled:border-border disabled:bg-transparent disabled:text-muted",
    variant === "danger" && "disabled:hover:bg-transparent disabled:hover:text-muted",
    variant === "danger-solid" && "bg-danger text-white hover:bg-[#A61F1F]",
    variant === "danger-solid" && "disabled:bg-border disabled:text-[#4A4A4E]",
    variant === "danger-solid" && "disabled:hover:bg-border disabled:hover:text-[#4A4A4E]",
    variant === "pill" && "bg-ink text-white hover:bg-[#2E2E31]",
    variant === "pill" && "disabled:bg-border disabled:text-[#4A4A4E]",
    variant === "pill" && "disabled:hover:bg-border disabled:hover:text-[#4A4A4E]",
    variant === "pill-outline" && "border border-ink bg-white text-ink hover:bg-surface",
    variant === "pill-outline" && "disabled:border-border disabled:text-muted",
    variant === "pill-outline" && "disabled:hover:bg-white disabled:hover:text-muted",
    className,
  );
}

/** Use for immediate actions; use gold once per screen and pills only inside job detail panels. */
export function Button({
  className,
  loading,
  size = "md",
  variant = "primary",
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  size?: ButtonSize;
  variant?: ButtonVariant;
}) {
  return (
    <button
      {...props}
      className={buttonClasses(variant, className, size)}
      aria-busy={loading ? true : props["aria-busy"]}
      disabled={loading || disabled}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/** Use when an action navigates; follow the gold and job-detail pill limits. */
export function ButtonLink({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <Link className={buttonClasses(variant, className, size)} {...props} />;
}
