"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

import { Loader2 } from "lucide-react";

import { cn } from "./cn";
import { toSentenceCase } from "./title-case";

export type ButtonVariant =
  "primary" | "gold" | "outline" | "ghost" | "danger" | "danger-solid" | "pill" | "pill-outline";
type ButtonSize = "md" | "icon";

function buttonClasses(variant: ButtonVariant, className?: string, size: ButtonSize = "md") {
  // Every button is a rounded pill (dashboard reference); ghost buttons are plain text links.
  const shape = variant === "ghost" ? "rounded-none" : "rounded-full";
  const dimensions =
    size === "icon"
      ? "size-11 min-h-11 p-0"
      : variant === "ghost"
        ? "min-h-11 px-0 text-sm font-semibold"
        : "min-h-12 px-6 text-sm font-semibold tracking-[0.01em]";

  return cn(
    "inline-flex items-center justify-center gap-2 transition-[color,background-color,border-color,transform] duration-200",
    "active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100",
    shape,
    dimensions,
    variant === "primary" && "bg-ink text-white hover:bg-[#33302c]",
    variant === "primary" && "disabled:bg-border disabled:text-secondary",
    variant === "primary" && "disabled:hover:bg-border disabled:hover:text-secondary",
    variant === "gold" && "bg-accent text-white hover:bg-accent-hover",
    variant === "gold" && "disabled:bg-border disabled:text-secondary",
    variant === "gold" && "disabled:hover:bg-border disabled:hover:text-secondary",
    variant === "outline" && "border border-border bg-surface-raised text-ink hover:border-ink",
    variant === "outline" && "disabled:border-border disabled:text-muted",
    variant === "outline" && "disabled:hover:border-border disabled:hover:text-muted",
    variant === "ghost" && "text-ink hover:underline hover:underline-offset-[5px]",
    variant === "ghost" && "disabled:text-muted disabled:hover:no-underline",
    variant === "ghost" && "disabled:hover:text-muted",
    variant === "danger" &&
      "border border-danger bg-transparent text-danger hover:bg-danger hover:text-white",
    variant === "danger" && "disabled:border-border disabled:bg-transparent disabled:text-muted",
    variant === "danger" && "disabled:hover:bg-transparent disabled:hover:text-muted",
    variant === "danger-solid" && "bg-danger text-white hover:bg-[#8f1e18]",
    variant === "danger-solid" && "disabled:bg-border disabled:text-secondary",
    variant === "danger-solid" && "disabled:hover:bg-border disabled:hover:text-secondary",
    variant === "pill" && "bg-ink text-white hover:bg-[#33302c]",
    variant === "pill" && "disabled:bg-border disabled:text-secondary",
    variant === "pill" && "disabled:hover:bg-border disabled:hover:text-secondary",
    variant === "pill-outline" &&
      "border border-border bg-surface-raised text-ink hover:border-ink",
    variant === "pill-outline" && "disabled:border-border disabled:text-muted",
    variant === "pill-outline" && "disabled:hover:bg-white disabled:hover:text-muted",
    className,
  );
}

/** Use for immediate actions; use gold once per screen and pills only inside job detail panels. */
/** Shows ALL-CAPS button text in sentence case; anything else is left as it is. */
function formatLabel(children: ReactNode): ReactNode {
  if (typeof children === "string") {
    return toSentenceCase(children);
  }
  if (Array.isArray(children)) {
    return children.map((child) => (typeof child === "string" ? toSentenceCase(child) : child));
  }
  return children;
}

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
      {formatLabel(children)}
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
  return (
    <Link className={buttonClasses(variant, className, size)} {...props}>
      {formatLabel(props.children)}
    </Link>
  );
}
