"use client";

import { ButtonLink, Card, Field, Input } from "@/components/ui";

type SettingsAccountProps = {
  /** Supplies the signed-in email address for the read-only field. */
  email: string;
};

/** Shows the sign-in email and the way to change the password. */
export function SettingsAccount({ email }: SettingsAccountProps) {
  return (
    <Card>
      <h2 className="font-display text-[28px] uppercase leading-none">Account</h2>
      <p className="mt-2 text-sm text-secondary">Your sign-in details for DX Connect.</p>
      <div className="mt-5 grid gap-4">
        <Field label="Email">
          <Input value={email} readOnly disabled />
        </Field>
        <ButtonLink href="/reset-password" variant="outline" className="justify-self-start">
          CHANGE PASSWORD
        </ButtonLink>
      </div>
    </Card>
  );
}
