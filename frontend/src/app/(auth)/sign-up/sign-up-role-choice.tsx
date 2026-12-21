"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Check } from "lucide-react";

import { Button } from "@/components/ui";
import { cn } from "@/components/ui/cn";

const choices = [
  {
    value: "seeker",
    title: "I'm looking for work",
    description: "Find jobs with the accommodation shown up front. Always free.",
  },
  {
    value: "employer",
    title: "I'm hiring",
    description: "Post jobs and find people. We verify every business first.",
  },
] as const;

type Role = (typeof choices)[number]["value"];

export function SignUpRoleChoice() {
  const router = useRouter();
  const [role, setRole] = useState<Role | null>(null);

  return (
    <form
      className="mt-8 grid gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (role) {
          router.push(`/sign-up?role=${role}`);
        }
      }}
    >
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-[15px] font-semibold">How will you use DX Connect?</legend>
        {choices.map((choice) => {
          const selected = role === choice.value;
          return (
            <label
              key={choice.value}
              className={cn(
                "relative grid cursor-pointer content-start gap-2 rounded-[20px] bg-surface-raised p-5",
                "focus-within:outline-2 focus-within:outline-focus-ring",
                "focus-within:outline-offset-2",
                selected
                  ? "border-2 border-ink shadow-card"
                  : "border border-border hover:border-[#bdb4a6]",
              )}
            >
              <input
                type="radio"
                name="role"
                value={choice.value}
                checked={selected}
                onChange={() => setRole(choice.value)}
                className="peer sr-only"
              />
              <span className="pr-8 text-lg font-semibold">{choice.title}</span>
              <span className="text-sm text-secondary">{choice.description}</span>
              {selected && (
                <span
                  aria-hidden="true"
                  className="absolute right-4 top-4 grid size-5 place-items-center bg-accent"
                >
                  <Check className="size-3.5 text-ink" />
                </span>
              )}
            </label>
          );
        })}
      </fieldset>
      <Button type="submit" disabled={!role} className="justify-self-start">
        CONTINUE
      </Button>
    </form>
  );
}
