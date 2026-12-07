import { Card, Field, Input, Textarea } from "@/components/ui";
import type { SeekerProfile } from "@/types";

export function ProfileAbout({
  profile,
  saveDraft,
  setProfile,
}: {
  profile: SeekerProfile;
  saveDraft: (input: Partial<SeekerProfile>) => Promise<void>;
  setProfile: (profile: SeekerProfile) => void;
}) {
  return (
    <Card>
      <details open>
        <summary className="cursor-pointer text-lg font-semibold">About</summary>
        <div className="mt-4 grid gap-4">
          <Field label="Full name">
            <Input
              value={profile.fullName}
              onChange={(event) => void saveDraft({ fullName: event.target.value })}
            />
          </Field>
          <Field label="Phone">
            <Input
              value={profile.phone}
              onBlur={(event) => void saveDraft({ phone: event.target.value })}
              onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
            />
          </Field>
          <Field label="Location">
            <Input
              value={profile.location}
              placeholder="Lagos"
              onBlur={(event) => void saveDraft({ location: event.target.value })}
              onChange={(event) => setProfile({ ...profile, location: event.target.value })}
            />
          </Field>
          <Field label="About your experience">
            <Textarea
              value={profile.experience}
              onBlur={(event) => void saveDraft({ experience: event.target.value })}
              onChange={(event) => setProfile({ ...profile, experience: event.target.value })}
            />
          </Field>
        </div>
      </details>
    </Card>
  );
}
