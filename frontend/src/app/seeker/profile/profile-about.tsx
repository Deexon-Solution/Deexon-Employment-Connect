"use client";

import { useState } from "react";

import { Field, Input } from "@/components/ui";
import type { SeekerProfile } from "@/types";

import { ProfileSection } from "./profile-section";

export function ProfileAbout({
  profile,
  saveDraft,
}: {
  profile: SeekerProfile;
  saveDraft: (input: Partial<SeekerProfile>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    fullName: profile.fullName,
    phone: profile.phone,
    location: profile.location,
  });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await saveDraft(form);
    setSaving(false);
  }

  return (
    <ProfileSection id="about" title="About you" saving={saving} onSave={() => void save()}>
      <Field label="Full name">
        <Input
          value={form.fullName}
          autoComplete="name"
          onChange={(event) => setForm({ ...form, fullName: event.target.value })}
        />
      </Field>
      <Field label="Phone" hint="Include the country code, for example +234 801 234 5678.">
        <Input
          value={form.phone}
          inputMode="tel"
          autoComplete="tel"
          onChange={(event) => setForm({ ...form, phone: event.target.value })}
        />
      </Field>
      <Field label="City">
        <Input
          value={form.location}
          placeholder="Lagos"
          autoComplete="address-level2"
          onChange={(event) => setForm({ ...form, location: event.target.value })}
        />
      </Field>
    </ProfileSection>
  );
}
