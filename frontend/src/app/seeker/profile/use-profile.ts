"use client";

import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/services/auth";
import { getProfile, getProfileCompleteness, updateProfile } from "@/services/seeker";
import type { Document, SeekerProfile } from "@/types";

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<SeekerProfile>();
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

  async function saveDraft(input: Partial<SeekerProfile>) {
    try {
      const next = await updateProfile(input);
      setProfile(next);
      setSaveError("");
      setMessage("Saved.");
      window.setTimeout(() => setMessage(""), 2200);
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught.message : "Unable to save changes.");
    }
  }

  function uploadDocument(file: File, retryOf?: string) {
    setUploadError("");
    if (file.size > 5 * 1024 * 1024 || !/\.(pdf|doc|docx)$/i.test(file.name)) {
      setUploadError("Upload a PDF, DOC, or DOCX file under 5 MB.");
      return;
    }
    if (!profile) {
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
        const documents = retryOf
          ? profile.documents.filter((item) => item.id !== retryOf).concat(document)
          : [...profile.documents, document];
        await saveDraft({ documents });
        if (retryOf) {
          setRetryFiles((current) => {
            const next = { ...current };
            delete next[retryOf];
            return next;
          });
        }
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

  return {
    user,
    profile,
    setProfile,
    completeness: profile ? getProfileCompleteness(profile) : undefined,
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
    setMessage,
    setSaveError,
  };
}
