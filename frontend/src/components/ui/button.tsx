"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

import { Loader2 } from "lucide-react";

import { cn } from "./cn";

export type ButtonVariant = "primary" | "outline" | "ghost" | "danger";

function buttonClasses(variant: ButtonVariant, className?: string) {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4",
    "text-[13px] font-semibold uppercase tracking-[.08em] transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-60",
    variant === "primary" && "bg-accent text-accent-contrast hover:bg-accent-hover",
    variant === "outline" &&
      "border border-border bg-transparent text-foreground hover:bg-surface-sunken",
    variant === "ghost" && "text-secondary hover:bg-surface-sunken",
    variant === "danger" && "bg-danger text-on-danger",
    className,
  );
}

export function Button({
  className,
  loading,
  variant = "primary",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; variant?: ButtonVariant }) {
  return (
    <button
      className={buttonClasses(variant, className)}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export function ButtonLink({
  className,
  variant = "primary",
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={buttonClasses(variant, className)} {...props} />;
}
