import { Card, Checkbox, Field, Input, Select, Textarea } from "@/components/ui";
import { JOB_CATEGORIES } from "@/lib/job-filters";
import type { SeekerProfile } from "@/types";

export function ProfilePreferences({
  profile,
  saveDraft,
  setProfile,
}: {
  profile: SeekerProfile;
  saveDraft: (input: Partial<SeekerProfile>) => Promise<void>;
  setProfile: (profile: SeekerProfile) => void;
}) {
  return (
    <>
      <Card>
        <details open>
          <summary className="cursor-pointer text-lg font-semibold">Preferred categories</summary>
          <div className="mt-4 grid gap-3">
            {JOB_CATEGORIES.map((category) => (
              <Checkbox
                key={category}
                label={category}
                checked={profile.preferredCategories.includes(category)}
                onChange={(event) =>
                  void saveDraft({
                    preferredCategories: event.target.checked
                      ? [...profile.preferredCategories, category]
                      : profile.preferredCategories.filter((item) => item !== category),
                  })
                }
              />
            ))}
          </div>
        </details>
      </Card>

      <Card>
        <details open>
          <summary className="cursor-pointer text-lg font-semibold">
            Education and experience
          </summary>
          <div className="mt-4 grid gap-4">
            <Field label="Education">
              <Textarea
                value={profile.education}
                onBlur={(event) => void saveDraft({ education: event.target.value })}
                onChange={(event) => setProfile({ ...profile, education: event.target.value })}
              />
            </Field>
            <Field label="Experience">
              <Textarea
                value={profile.experience}
                onBlur={(event) => void saveDraft({ experience: event.target.value })}
                onChange={(event) => setProfile({ ...profile, experience: event.target.value })}
              />
            </Field>
          </div>
        </details>
      </Card>

      <Card>
        <details open>
          <summary className="cursor-pointer text-lg font-semibold">Accommodation needs</summary>
          <div className="mt-4 grid gap-4">
            <Checkbox
              label="I need accommodation"
              checked={profile.needsAccommodation}
              onChange={(event) => void saveDraft({ needsAccommodation: event.target.checked })}
            />
            <Field label="Sharing preference">
              <Select
                className="min-h-11"
                value={profile.accommodationSharing}
                onChange={(event) =>
                  void saveDraft({
                    accommodationSharing: event.target
                      .value as SeekerProfile["accommodationSharing"],
                  })
                }
              >
                <option value="shared_ok">Shared is okay</option>
                <option value="private_only">Private only</option>
                <option value="either">Either</option>
              </Select>
            </Field>
            <Field label="Maximum distance (km)">
              <Input
                type="number"
                min="0"
                value={profile.maxDistanceKm}
                onChange={(event) =>
                  setProfile({ ...profile, maxDistanceKm: Number(event.target.value) })
                }
                onBlur={(event) => void saveDraft({ maxDistanceKm: Number(event.target.value) })}
              />
            </Field>
          </div>
        </details>
      </Card>

      <Card>
        <details open>
          <summary className="cursor-pointer text-lg font-semibold">Available from</summary>
          <div className="mt-4">
            <Field label="Start date">
              <Input
                type="date"
                value={profile.availableFrom}
                onChange={(event) => setProfile({ ...profile, availableFrom: event.target.value })}
                onBlur={(event) => void saveDraft({ availableFrom: event.target.value })}
              />
            </Field>
          </div>
        </details>
      </Card>
    </>
  );
}
