"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Button,
  ButtonLink,
  ErrorState,
  PageHeader,
  SectionLabel,
  Skeleton,
  Stepper,
} from "@/components/ui";
import {
  deleteSeekerDocument,
  documentProblem,
  uploadSeekerDocument,
} from "@/services/seeker/documents";
import { getProfile, getProfileCompleteness, updateProfile } from "@/services/seeker";
import type { SeekerProfile } from "@/types";

import { AboutStep } from "./about-step";
import { CvStep } from "./cv-step";
import { SkillsStep } from "./skills-step";
import { EducationStep } from "./education-step";
import { ExperienceStep } from "./experience-step";
import { StayStep } from "./stay-step";
import type { StepErrors } from "./types";

const STEPS = ["ABOUT YOU", "SKILLS", "EXPERIENCE", "EDUCATION", "YOUR CV", "A PLACE TO STAY"];
/** Step numbers, in the order above. */
const EXPERIENCE_STEP = 2;
const EDUCATION_STEP = 3;
const CV_STEP = 4;
const STAY_STEP = 5;
/** Steps the seeker may skip and fill in later. */
const SKIPPABLE = [EXPERIENCE_STEP, EDUCATION_STEP, CV_STEP];
const PHONE_PATTERN = /^(\+234|0)[789]\d{9}$/;

function validate(step: number, draft: SeekerProfile): StepErrors {
  const errors: StepErrors = {};
  if (step === 0) {
    if (draft.fullName.trim().length < 2) {
      errors.fullName = "Enter your full name.";
    }
    if (!PHONE_PATTERN.test(draft.phone)) {
      errors.phone = "Enter a valid Nigerian phone number.";
    }
    if (!draft.location.trim()) {
      errors.location = "Add the city you live in.";
    }
    if (!draft.availableFrom || Number.isNaN(Date.parse(draft.availableFrom))) {
      errors.availableFrom = "Choose when you can start.";
    }
  }
  if (step === 1) {
    if (!draft.skills.length) {
      errors.skills = "Add at least one skill.";
    }
    if (!draft.preferredCategories.length) {
      errors.preferredCategories = "Choose at least one job field.";
    }
  }
  if (
    step === STAY_STEP &&
    draft.needsAccommodation &&
    draft.maxDistanceKind === "km" &&
    draft.maxDistanceKm <= 0
  ) {
    errors.maxDistanceKm = "Enter how far you can travel.";
  }
  return errors;
}

function fieldsForStep(step: number, draft: SeekerProfile): Partial<SeekerProfile> {
  if (step === 0) {
    return {
      fullName: draft.fullName.trim(),
      phone: draft.phone,
      location: draft.location.trim(),
      availableFrom: draft.availableFrom,
    };
  }
  if (step === 1) {
    return {
      skills: draft.skills,
      preferredCategories: draft.preferredCategories,
    };
  }
  if (step === EXPERIENCE_STEP || step === EDUCATION_STEP) {
    // Each entry is saved the moment it is added, so there is nothing more to send.
    return {};
  }
  if (step === CV_STEP) {
    return { documents: draft.documents };
  }
  return {
    needsAccommodation: draft.needsAccommodation,
    accommodationSharing: draft.accommodationSharing,
    maxDistanceKind: draft.maxDistanceKind,
    maxDistanceKm: draft.maxDistanceKm,
  };
}

export default function Welcome() {
  const router = useRouter();
  const [profile, setProfile] = useState<SeekerProfile>();
  const [draft, setDraft] = useState<SeekerProfile>();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<StepErrors>({});
  const [summary, setSummary] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(() => {
    getProfile()
      .then((next) => {
        setProfile(next);
        setDraft(next);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function update(patch: Partial<SeekerProfile>) {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  }

  async function persist(partial: Partial<SeekerProfile>) {
    const saved = await updateProfile(partial);
    setProfile(saved);
    setDraft(saved);
  }

  async function next() {
    if (!draft) {
      return;
    }
    const found = validate(step, draft);
    setErrors(found);
    setSummary(Object.values(found));
    if (Object.keys(found).length) {
      return;
    }
    setSaving(true);
    try {
      await persist(fieldsForStep(step, draft));
      if (step < STEPS.length - 1) {
        setStep(step + 1);
      } else {
        setDone(true);
      }
    } catch (caught) {
      setSummary([caught instanceof Error ? caught.message : "Unable to save this step."]);
    } finally {
      setSaving(false);
    }
  }

  /** Goes to the previous step; what was typed stays in the draft and saves on Continue. */
  function back() {
    setErrors({});
    setSummary([]);
    setStep((current) => Math.max(0, current - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function finishLater() {
    if (!draft) {
      return;
    }
    setSaving(true);
    try {
      await persist(fieldsForStep(step, draft));
      router.push("/seeker/dashboard");
    } catch (caught) {
      setSummary([caught instanceof Error ? caught.message : "Unable to save your profile."]);
      setSaving(false);
    }
  }

  async function uploadCv(file: File) {
    if (!draft) {
      return;
    }
    const problem = documentProblem(file);
    if (problem) {
      setErrors((current) => ({ ...current, cv: problem }));
      return;
    }
    setErrors((current) => ({ ...current, cv: "" }));
    setUploading(true);
    try {
      // Really uploads the file; the profile itself has no place for documents.
      const document = await uploadSeekerDocument(file, "CV");
      const replaced = draft.documents.filter((item) => item.type === "CV");
      await Promise.all(replaced.map((item) => deleteSeekerDocument(item.id)));
      const documents = [...draft.documents.filter((item) => item.type !== "CV"), document];
      setDraft((current) => (current ? { ...current, documents } : current));
      setProfile((current) => (current ? { ...current, documents } : current));
    } catch (caught) {
      setSummary([caught instanceof Error ? caught.message : "Unable to upload your CV."]);
    } finally {
      setUploading(false);
    }
  }

  if (loadError) {
    return <ErrorState onRetry={load} />;
  }
  if (!draft || !profile) {
    return <Skeleton className="h-[560px]" />;
  }

  if (done) {
    const completeness = getProfileCompleteness(draft);
    return (
      <div className="grid gap-6">
        <SectionLabel label="PROFILE COMPLETE" />
        <h1 className="font-display text-[48px] leading-[1.02] sm:text-[56px]">
          YOU&apos;RE READY
        </h1>
        <p className="max-w-xl text-secondary">
          Your profile is {completeness.percent}% complete. Employers see it when you apply.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/seeker/jobs" variant="gold">
            SEE YOUR MATCHES
          </ButtonLink>
          <ButtonLink href="/seeker/dashboard" variant="outline">
            GO TO DASHBOARD
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8">
      <div>
        <PageHeader eyebrow="WELCOME TO DX CONNECT" title="Let's set up your profile" />
        <p className="mt-4 max-w-2xl text-sm text-secondary">
          It takes about three minutes. Employers see this when you apply.
        </p>
      </div>
      <Stepper steps={STEPS.map((label) => ({ label }))} current={step + 1} compactOnPhone />
      {summary.length > 0 && (
        <div role="alert" className="border border-danger bg-white p-4 text-sm text-danger">
          <p className="font-semibold">Please fix the following:</p>
          <ul className="mt-2 list-disc pl-5">
            {summary.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}
      <section className="grid gap-6 rounded-[20px] border border-border/70 bg-surface-raised p-6 max-[639px]:p-4">
        {step === 0 && <AboutStep draft={draft} onChange={update} errors={errors} />}
        {step === 1 && <SkillsStep draft={draft} onChange={update} errors={errors} />}
        {step === EXPERIENCE_STEP && (
          <ExperienceStep
            entries={draft.experienceHistory}
            onChange={(experienceHistory) => {
              setDraft((current) => (current ? { ...current, experienceHistory } : current));
              setProfile((current) => (current ? { ...current, experienceHistory } : current));
            }}
          />
        )}
        {step === EDUCATION_STEP && (
          <EducationStep
            entries={draft.educationHistory}
            onChange={(educationHistory) => {
              setDraft((current) => (current ? { ...current, educationHistory } : current));
              setProfile((current) => (current ? { ...current, educationHistory } : current));
            }}
          />
        )}
        {step === CV_STEP && (
          <CvStep
            draft={draft}
            onChange={update}
            onUpload={uploadCv}
            uploading={uploading}
            errors={errors}
          />
        )}
        {step === STAY_STEP && <StayStep draft={draft} onChange={update} errors={errors} />}
        {step === CV_STEP && (
          <p className="text-sm text-secondary">
            Employers expect a CV. You can add it later from your profile.
          </p>
        )}
        {/* On phones: Back and Continue side by side on top, the lighter options under them. */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 max-[639px]:flex-col-reverse max-[639px]:items-stretch">
          <Button
            variant="ghost"
            disabled={saving}
            onClick={() => void finishLater()}
            className="max-[639px]:self-center"
          >
            SAVE AND FINISH LATER
          </Button>
          <div className="flex flex-wrap items-center gap-3 max-[639px]:grid max-[639px]:grid-cols-2">
            {step > 0 && (
              <Button variant="outline" disabled={saving} onClick={back}>
                BACK
              </Button>
            )}
            {SKIPPABLE.includes(step) && (
              <Button
                variant="ghost"
                disabled={saving}
                onClick={() => setStep(step + 1)}
                className="max-[639px]:order-last max-[639px]:col-span-2"
              >
                I&apos;LL ADD IT LATER
              </Button>
            )}
            <Button
              variant="primary"
              loading={saving}
              onClick={() => void next()}
              className={step === 0 ? "max-[639px]:col-span-2" : undefined}
            >
              {step === STEPS.length - 1 ? "FINISH" : "CONTINUE"}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
