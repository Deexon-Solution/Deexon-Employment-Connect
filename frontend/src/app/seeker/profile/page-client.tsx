"use client";

import { ErrorState, Skeleton } from "@/components/ui";
import { ProfileAbout } from "@/app/seeker/profile/profile-about";
import { ProfileDocuments } from "@/app/seeker/profile/profile-documents";
import { ProfileHeader } from "@/app/seeker/profile/profile-header";
import { ProfilePreferences } from "@/app/seeker/profile/profile-preferences";
import { ProfileSkills } from "@/app/seeker/profile/profile-skills";
import { useProfile } from "@/app/seeker/profile/use-profile";

export default function Profile() {
  const {
    user,
    profile,
    setProfile,
    completeness,
    message,
    uploading,
    uploadError,
    retryFiles,
    loadError,
    saveError,
    load,
    saveDraft,
    uploadDocument,
    setUploadError,
  } = useProfile();

  if (loadError) {
    return <ErrorState onRetry={load} />;
  }
  if (!profile || !completeness) {
    return <Skeleton className="h-[620px]" />;
  }

  return (
    <div>
      <ProfileHeader profile={profile} completeness={completeness.percent} />
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <ProfileAbout profile={profile} saveDraft={saveDraft} setProfile={setProfile} />
        <ProfileSkills profile={profile} saveDraft={saveDraft} />
        <ProfilePreferences profile={profile} saveDraft={saveDraft} setProfile={setProfile} />
        <ProfileDocuments
          documents={profile.documents}
          uploading={uploading}
          uploadError={uploadError}
          retryFiles={retryFiles}
          onUpload={uploadDocument}
          setUploadError={setUploadError}
        />
      </div>
      <p className="mt-5 text-sm text-muted">
        Accommodation needs and availability are only shown to employers whose vacancy you applied
        to.
      </p>
      {message && (
        <p className="mt-3 text-sm text-success" role="status" aria-live="polite">
          {message}
        </p>
      )}
      {saveError && (
        <p className="mt-3 text-sm text-danger" role="alert">
          {saveError}
        </p>
      )}
      {user && !user.emailVerified && (
        <p className="mt-3 text-sm text-warning">Verify your email before applying to vacancies.</p>
      )}
    </div>
  );
}
