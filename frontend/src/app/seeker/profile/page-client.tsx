"use client";

import { ErrorState, PageHeader, Skeleton, Toast } from "@/components/ui";

import { ProfileAbout } from "./profile-about";
import { ProfileAvailability, ProfileStay } from "./profile-preferences";
import { ProfileDocuments } from "./profile-documents";
import { ProfileEducation } from "./profile-education";
import { ProfileExperience } from "./profile-experience";
import { ProfileSkills } from "./profile-skills";
import { ProfileSummary } from "./profile-summary";
import { useProfile } from "./use-profile";

export default function Profile() {
  const {
    user,
    profile,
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
    removeDocument,
    setUploadError,
    setMessage,
    setSaveError,
    replaceEducation,
    replaceExperience,
  } = useProfile();

  if (loadError) {
    return <ErrorState onRetry={load} />;
  }
  if (!profile || !completeness) {
    return <Skeleton className="h-[620px]" />;
  }

  return (
    <div>
      <PageHeader eyebrow="WHAT EMPLOYERS SEE" title="Profile" />
      <div className="mt-8 grid gap-6 min-[960px]:grid-cols-[280px_minmax(0,1fr)]">
        <ProfileSummary profile={profile} completeness={completeness} />
        <div className="grid gap-5">
          <ProfileAbout profile={profile} saveDraft={saveDraft} />
          <ProfileSkills profile={profile} saveDraft={saveDraft} />
          <ProfileExperience entries={profile.experienceHistory} onChange={replaceExperience} />
          <ProfileEducation entries={profile.educationHistory} onChange={replaceEducation} />
          <ProfileDocuments
            documents={profile.documents}
            uploading={uploading}
            uploadError={uploadError}
            retryFiles={retryFiles}
            onUpload={uploadDocument}
            setUploadError={setUploadError}
            saveDraft={saveDraft}
            removeDocument={removeDocument}
          />
          <ProfileStay profile={profile} saveDraft={saveDraft} />
          <ProfileAvailability profile={profile} saveDraft={saveDraft} />
        </div>
      </div>
      {user && !user.emailVerified && (
        <p className="mt-5 text-sm text-warning">Verify your email before applying to vacancies.</p>
      )}
      <Toast
        message={saveError || message}
        tone={saveError ? "error" : "status"}
        onDismiss={() => {
          setMessage("");
          setSaveError("");
        }}
      />
    </div>
  );
}
