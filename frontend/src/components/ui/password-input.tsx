"use client";

import { useState } from "react";
import type { InputHTMLAttributes } from "react";

import { Eye, EyeOff } from "lucide-react";

import { cn } from "./cn";
import { Input } from "./input";

/** Use to accept a password while letting the user reveal or hide its value. */
export function PasswordInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className={cn("pr-12", className)} />
      <button
        type="button"
        aria-label={show ? "Hide password" : "Show password"}
        className={cn(
          "absolute right-0.5 top-1/2 grid size-11 -translate-y-1/2",
          "place-items-center text-ink",
        )}
        onClick={() => setShow(!show)}
      >
        {show ? (
          <EyeOff className="size-5" aria-hidden="true" />
        ) : (
          <Eye className="size-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
