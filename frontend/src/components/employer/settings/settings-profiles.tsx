"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Badge, Button, Card } from "@/components/ui";
import { useAuth } from "@/services/auth";

type SettingsProfilesProps = {
  /** Names the employer profile shown as the current one. */
  businessName?: string;
};

/** Lets an employer switch to a seeker profile or add one with the same email. */
export function SettingsProfiles({ businessName }: SettingsProfilesProps) {
  const { user, setActiveRole, addRole } = useAuth();
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const hasSeekerProfile = Boolean(user?.roles.includes("seeker"));

  /** Switches to the existing seeker profile or starts one with the same email. */
  async function handleSwitchToSeeker() {
    if (hasSeekerProfile) {
      setActiveRole("seeker");
      router.push("/seeker/dashboard");
      return;
    }
    setIsAdding(true);
    try {
      await addRole("seeker");
      router.push("/seeker/welcome");
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <Card>
      <h2 className="font-display text-[28px] uppercase leading-none">Profiles</h2>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold">{businessName ?? "Employer"}</p>
          <p className="text-sm text-secondary">Your current profile.</p>
        </div>
        <Badge>Current</Badge>
      </div>
      <div className="mt-5 grid gap-2 border-t border-border pt-5">
        <Button
          variant="outline"
          loading={isAdding}
          className="justify-self-start"
          onClick={() => void handleSwitchToSeeker()}
        >
          {hasSeekerProfile ? "SWITCH TO JOB SEEKER" : "ADD A JOB SEEKER PROFILE"}
        </Button>
        <p className="text-sm text-secondary">
          {hasSeekerProfile
            ? "Both profiles use this email and stay separate."
            : "Look for work with the same email. Your two profiles stay separate."}
        </p>
      </div>
    </Card>
  );
}
