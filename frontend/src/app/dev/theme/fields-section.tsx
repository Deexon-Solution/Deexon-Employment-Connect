"use client";

import { useState } from "react";

import {
  Checkbox,
  Field,
  FileDrop,
  Input,
  PrefixInput,
  RadioGroup,
  SectionLabel,
  Select,
  Switch,
  Textarea,
  UploadedFile,
} from "@/components/ui";

/** Use to preview the shared form controls, validation, and upload affordances. */
export function FieldsSection() {
  const [employmentType, setEmploymentType] = useState("full-time");
  const [availableSoon, setAvailableSoon] = useState(true);
  const [showAccommodation, setShowAccommodation] = useState(true);
  const [file, setFile] = useState<{ name: string; size: number | string } | null>({
    name: "amara-okafor-cv.pdf",
    size: "420 KB",
  });

  return (
    <section className="grid gap-5">
      <SectionLabel index="05" label="Fields" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name">
          <Input defaultValue="Amara Okafor" />
        </Field>
        <Field label="Email">
          <Input type="email" defaultValue="amara.okafor@example.com" />
        </Field>
        <Field label="Email address" error="Enter a valid email address.">
          <Input type="email" defaultValue="amara@" />
        </Field>
        <Field label="Work location">
          <Select defaultValue="Lagos">
            <option value="Lagos">Lagos</option>
            <option value="Abuja">Abuja</option>
            <option value="Ibadan">Ibadan</option>
          </Select>
        </Field>
        <Field label="Phone number" optional>
          <PrefixInput defaultValue="080 1234 5678" />
        </Field>
        <Field label="Disabled field">
          <Input disabled placeholder="Not available yet" />
        </Field>
        <Field label="About your work" hint="A short introduction for employers.">
          <Textarea
            defaultValue="I build clear, accessible experiences for teams in Lagos."
            maxLength={180}
            showCount
          />
        </Field>
        <div className="grid gap-3">
          <p className="text-[13px] font-semibold text-ink">Upload your CV</p>
          <FileDrop
            label="Choose a CV"
            hint="PDF or Word, up to 5 MB"
            accept=".pdf,.doc,.docx"
            onFile={(selected) => setFile({ name: selected.name, size: selected.size })}
          />
          {file ? (
            <UploadedFile name={file.name} size={file.size} onRemove={() => setFile(null)} />
          ) : (
            <p className="text-sm text-muted">No CV selected.</p>
          )}
        </div>
        <div className="grid gap-2">
          <p className="text-[13px] font-semibold text-ink">Employment type</p>
          <RadioGroup
            options={[
              { value: "full-time", label: "Full-time" },
              { value: "contract", label: "Contract" },
            ]}
            value={employmentType}
            onChange={setEmploymentType}
          />
        </div>
        <div className="grid gap-2">
          <p className="text-[13px] font-semibold text-ink">Availability</p>
          <Checkbox
            label="Available within two weeks"
            checked={availableSoon}
            onChange={(event) => setAvailableSoon(event.currentTarget.checked)}
          />
        </div>
        <Switch
          label="Share accommodation needs"
          checked={showAccommodation}
          onChange={setShowAccommodation}
        />
      </div>
    </section>
  );
}
