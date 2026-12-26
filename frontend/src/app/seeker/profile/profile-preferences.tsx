"use client";

import { useState } from "react";

import { Field, Input, RadioGroup, Select } from "@/components/ui";
import type { SeekerProfile } from "@/types";

import { ProfileSection } from "./profile-section";

export function ProfileStay({
  profile,
  saveDraft,
}: {
  profile: SeekerProfile;
  saveDraft: (input: Partial<SeekerProfile>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    needsAccommodation: profile.needsAccommodation,
    accommodationSharing: profile.accommodationSharing,
    maxDistanceKind: profile.maxDistanceKind,
    maxDistanceKm: profile.maxDistanceKm,
  });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await saveDraft(form);
    setSaving(false);
  }

  return (
    <ProfileSection id="stay" title="A place to stay" saving={saving} onSave={() => void save()}>
      <Field label="Do you need accommodation with your job?">
        <RadioGroup
          name="profile-accommodation"
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
          value={form.needsAccommodation ? "yes" : "no"}
          onChange={(value) => setForm({ ...form, needsAccommodation: value === "yes" })}
        />
      </Field>
      {form.needsAccommodation && (
        <>
          <Field label="Sharing preference">
            <Select
              value={form.accommodationSharing}
              onChange={(event) =>
                setForm({
                  ...form,
                  accommodationSharing: event.target.value as SeekerProfile["accommodationSharing"],
                })
              }
            >
              <option value="shared_ok">Shared is fine</option>
              <option value="private_only">Private only</option>
              <option value="either">Either</option>
            </Select>
          </Field>
          <Field label="How far from work?">
            <Select
              value={form.maxDistanceKind}
              onChange={(event) =>
                setForm({
                  ...form,
                  maxDistanceKind: event.target.value as SeekerProfile["maxDistanceKind"],
                })
              }
            >
              <option value="on_site">On site</option>
              <option value="walking">Walking distance</option>
              <option value="km">Up to a distance</option>
            </Select>
          </Field>
          {form.maxDistanceKind === "km" && (
            <Field label="Maximum distance (km)">
              <Input
                type="number"
                min="1"
                inputMode="numeric"
                placeholder="e.g. 10"
                value={form.maxDistanceKm || ""}
                onChange={(event) =>
                  setForm({ ...form, maxDistanceKm: Number(event.target.value) })
                }
              />
            </Field>
          )}
        </>
      )}
    </ProfileSection>
  );
}

export function ProfileAvailability({
  profile,
  saveDraft,
}: {
  profile: SeekerProfile;
  saveDraft: (input: Partial<SeekerProfile>) => Promise<void>;
}) {
  const [availableFrom, setAvailableFrom] = useState(profile.availableFrom);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await saveDraft({ availableFrom });
    setSaving(false);
  }

  return (
    <ProfileSection
      id="availability"
      title="Availability"
      saving={saving}
      onSave={() => void save()}
    >
      <Field label="Available from">
        <Input
          type="date"
          value={availableFrom}
          onChange={(event) => setAvailableFrom(event.target.value)}
        />
      </Field>
    </ProfileSection>
  );
}
