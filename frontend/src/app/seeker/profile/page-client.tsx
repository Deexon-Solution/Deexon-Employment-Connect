"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/services/auth";
import { getProfile, getProfileCompleteness, searchSkills, updateProfile } from "@/services/seeker";
import { JOB_CATEGORIES } from "@/lib/job-filters";
import type { Document, SeekerProfile } from "@/types";
import {
  Button,
  Card,
  Checkbox,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Select,
  Skeleton,
  Textarea,
} from "@/components/ui";

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<SeekerProfile>();
  const [skill, setSkill] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [retryFiles, setRetryFiles] = useState<Record<string, File>>({});
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState("");

  const load = useCallback(() => {
    getProfile()
      .then((next) => {
        setProfile(next);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loadError) return <ErrorState onRetry={load} />;
  if (!profile) return <Skeleton className="h-[620px]" />;
  const currentProfile = profile;
  const completeness = getProfileCompleteness(profile);

  async function saveDraft(input: Partial<SeekerProfile>) {
    try {
      const next = await updateProfile(input);
      setProfile(next);
      setSaveError("");
      setMessage("Draft saved.");
      window.setTimeout(() => setMessage(""), 2200);
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught.message : "Unable to save changes.");
    }
  }

  function addSkill(value: string) {
    if (!value || currentProfile.skills.includes(value) || currentProfile.skills.length >= 8) return;
    void saveDraft({ skills: [...currentProfile.skills, value] });
    setSkill("");
    setSuggestions([]);
  }

  function uploadDocument(file: File, retryOf?: string) {
    setUploadError("");
    if (file.size > 5 * 1024 * 1024 || !/\.(pdf|doc|docx)$/i.test(file.name)) {
      setUploadError("Upload a PDF, DOC, or DOCX file under 5 MB.");
      return;
    }
    setUploading(true);
    window.setTimeout(async () => {
      try {
        const document: Document = {
          id: retryOf ?? `doc-${Date.now()}`,
          name: file.name,
          type: file.name.toLowerCase().includes("cv") ? "CV" : "CERTIFICATE",
          size: file.size,
          status: file.name.toLowerCase().includes("fail") ? "FAILED" : "READY",
        };
        const documents = retryOf ? currentProfile.documents.filter((item) => item.id !== retryOf).concat(document) : [...currentProfile.documents, document];
        await saveDraft({ documents });
        if (retryOf) setRetryFiles((current) => { const next = { ...current }; delete next[retryOf]; return next; });
        if (document.status === "FAILED") {
          setRetryFiles((current) => ({ ...current, [document.id]: file }));
          setMessage("");
          setUploadError("Upload failed. Retry the file.");
        }
      } catch (caught) {
        setUploadError(caught instanceof Error ? caught.message : "Unable to upload the file.");
      } finally {
        setUploading(false);
      }
    }, 850);
  }

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">My profile</p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid size-16 place-items-center rounded-full bg-accent-soft text-xl font-semibold text-accent-soft-text">{initials(profile.fullName)}</div>
          <div>
            <h1 className="text-4xl">{profile.fullName}</h1>
            <p className="mt-2 text-secondary">{profile.location || "Add your location"} · {profile.email}</p>
            <p className="mt-1 text-sm text-secondary">{profile.phone}</p>
          </div>
        </div>
        <div className="rounded-full border-4 border-accent p-4 text-center">
          <strong>{completeness.percent}%</strong>
          <span className="block text-xs text-muted">complete</span>
        </div>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Card>
          <details open>
            <summary className="cursor-pointer text-lg font-semibold">About</summary>
            <div className="mt-4 grid gap-4">
              <Field label="Full name"><Input value={profile.fullName} onChange={(event) => void saveDraft({ fullName: event.target.value })} /></Field>
              <Field label="Phone"><Input value={profile.phone} onBlur={(event) => void saveDraft({ phone: event.target.value })} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} /></Field>
              <Field label="Location"><Input value={profile.location} placeholder="Lagos" onBlur={(event) => void saveDraft({ location: event.target.value })} onChange={(event) => setProfile({ ...profile, location: event.target.value })} /></Field>
              <Field label="About your experience"><Textarea value={profile.experience} onBlur={(event) => void saveDraft({ experience: event.target.value })} onChange={(event) => setProfile({ ...profile, experience: event.target.value })} /></Field>
            </div>
          </details>
        </Card>

        <Card>
          <details open>
            <summary className="cursor-pointer text-lg font-semibold">Skills</summary>
            <div className="mt-4 grid gap-4">
              <Field label="Add up to 8 skills" hint="Search the shared Deexon skills list and press Enter.">
                <Input value={skill} onChange={(event) => { setSkill(event.target.value); void searchSkills(event.target.value).then(setSuggestions).catch(() => setSuggestions([])); }} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addSkill(skill); } }} />
                {suggestions.length > 0 && <div className="rounded-lg border border-border p-2">{suggestions.map((item) => <button key={item} type="button" className="block w-full rounded p-2 text-left text-sm hover:bg-surface-sunken" onClick={() => addSkill(item)}>{item}</button>)}</div>}
              </Field>
              {profile.skills.length ? <div className="flex flex-wrap gap-2">{profile.skills.map((item) => <Chip key={item}>{item}</Chip>)}</div> : <EmptyState title="Add your first skill" />}
            </div>
          </details>
        </Card>

        <Card>
          <details open>
            <summary className="cursor-pointer text-lg font-semibold">Preferred categories</summary>
            <div className="mt-4 grid gap-3">
              {JOB_CATEGORIES.map((category) => <Checkbox key={category} label={category} checked={profile.preferredCategories.includes(category)} onChange={(event) => void saveDraft({ preferredCategories: event.target.checked ? [...profile.preferredCategories, category] : profile.preferredCategories.filter((item) => item !== category) })} />)}
            </div>
          </details>
        </Card>

        <Card>
          <details open>
            <summary className="cursor-pointer text-lg font-semibold">Education and experience</summary>
            <div className="mt-4 grid gap-4">
              <Field label="Education"><Textarea value={profile.education} onBlur={(event) => void saveDraft({ education: event.target.value })} onChange={(event) => setProfile({ ...profile, education: event.target.value })} /></Field>
              <Field label="Experience"><Textarea value={profile.experience} onBlur={(event) => void saveDraft({ experience: event.target.value })} onChange={(event) => setProfile({ ...profile, experience: event.target.value })} /></Field>
            </div>
          </details>
        </Card>

        <Card>
          <details open>
            <summary className="cursor-pointer text-lg font-semibold">Accommodation needs</summary>
            <div className="mt-4 grid gap-4">
              <Checkbox label="I need accommodation" checked={profile.needsAccommodation} onChange={(event) => void saveDraft({ needsAccommodation: event.target.checked })} />
              <Field label="Sharing preference"><Select className="min-h-11" value={profile.accommodationSharing} onChange={(event) => void saveDraft({ accommodationSharing: event.target.value as SeekerProfile["accommodationSharing"] })}><option value="shared_ok">Shared is okay</option><option value="private_only">Private only</option><option value="either">Either</option></Select></Field>
              <Field label="Maximum distance (km)"><Input type="number" min="0" value={profile.maxDistanceKm} onChange={(event) => setProfile({ ...profile, maxDistanceKm: Number(event.target.value) })} onBlur={(event) => void saveDraft({ maxDistanceKm: Number(event.target.value) })} /></Field>
            </div>
          </details>
        </Card>

        <Card>
          <details open>
            <summary className="cursor-pointer text-lg font-semibold">Available from</summary>
            <div className="mt-4"><Field label="Start date"><Input type="date" value={profile.availableFrom} onChange={(event) => setProfile({ ...profile, availableFrom: event.target.value })} onBlur={(event) => void saveDraft({ availableFrom: event.target.value })} /></Field></div>
          </details>
        </Card>

        <Card className="lg:col-span-2">
          <details open>
            <summary className="cursor-pointer text-lg font-semibold">Documents</summary>
            <p className="mt-3 text-secondary">Upload a CV or certificate as PDF, DOC, or DOCX under 5 MB.</p>
            <label className="mt-4 inline-flex cursor-pointer rounded-lg border border-border px-4 py-3 text-sm font-semibold"><span>{uploading ? "Uploading..." : "Upload document"}</span><input className="sr-only" type="file" accept=".pdf,.doc,.docx" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadDocument(file); }} /></label>
            {uploadError && <p className="mt-3 text-sm text-danger" role="alert">{uploadError}</p>}
            <div className="mt-4 grid gap-3">{profile.documents.length ? profile.documents.map((document) => <div key={document.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"><span>{document.name} <span className="text-sm text-muted">({Math.ceil(document.size / 1024)} KB)</span></span><div className="flex items-center gap-3"><span className={`text-xs font-semibold ${document.status === "FAILED" ? "text-danger" : "text-success"}`}>{document.status}</span>{document.status === "FAILED" && <Button variant="outline" disabled={uploading} onClick={() => { const file = retryFiles[document.id]; if (file) void uploadDocument(file, document.id); else setUploadError("Choose the file again to retry."); }}>Retry</Button>}</div></div>) : <EmptyState title="No documents uploaded" />}</div>
          </details>
        </Card>
      </div>
      <p className="mt-5 text-sm text-muted">Accommodation needs and availability are only shown to employers whose vacancy you applied to.</p>
      {message && <p className="mt-3 text-sm text-success" role="status" aria-live="polite">{message}</p>}
      {saveError && <p className="mt-3 text-sm text-danger" role="alert">{saveError}</p>}
      {user && !user.emailVerified && <p className="mt-3 text-sm text-warning">Verify your email before applying to vacancies.</p>}
    </div>
  );
}
