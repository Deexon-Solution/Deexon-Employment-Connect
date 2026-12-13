"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useAuth } from "@/services/auth";
import { ApiError, apiRequest } from "@/lib/api";
import { getProfile, getProfileCompleteness, updateProfile } from "@/services/seeker";
import type { Document, SeekerProfile } from "@/types";

/** Delay before a profile change is persisted to the API. */
const AUTO_SAVE_DELAY_MS = 800;

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<SeekerProfile>();
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [retryFiles, setRetryFiles] = useState<Record<string, File>>({});
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState("");

  const saveTimeout = useRef<number | null>(null);
  const pendingResolve = useRef<(() => void) | null>(null);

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

  useEffect(() => {
    return () => {
      if (saveTimeout.current) {
        window.clearTimeout(saveTimeout.current);
      }
    };
  }, []);

  /**
   * Persists profile changes after a short debounce. Only the most recent
   * call wins; earlier superseded calls resolve without saving. Sends the
   * current profile version for optimistic concurrency. On a 409 conflict,
   * reloads the newer profile and shows a message.
   */
  async function saveDraft(input: Partial<SeekerProfile>): Promise<void> {
    if (pendingResolve.current) {
      pendingResolve.current();
      pendingResolve.current = null;
    }
    if (saveTimeout.current) {
      window.clearTimeout(saveTimeout.current);
    }
    await new Promise<void>((resolve) => {
      pendingResolve.current = resolve;
      saveTimeout.current = window.setTimeout(async () => {
        saveTimeout.current = null;
        pendingResolve.current = null;
        const payload: Partial<SeekerProfile> = { ...input };
        const version = profile?.version;
        if (version !== undefined) {
          payload.version = version;
        }
        try {
          const saved = await updateProfile(payload);
          setProfile(saved);
          setSaveError("");
          setMessage("Saved.");
          window.setTimeout(() => setMessage(""), 2200);
        } catch (caught) {
          const error = caught as ApiError;
          if (error.status === 409) {
            try {
              const refreshed = await getProfile();
              setProfile(refreshed);
            } catch {
              // Keep the stale profile if the reload fails.
            }
            setSaveError("");
            setMessage("This profile was updated in another tab. We've loaded the latest version.");
            window.setTimeout(() => setMessage(""), 4000);
          } else {
            setSaveError(caught instanceof Error ? caught.message : "Unable to save changes.");
          }
        }
        resolve();
      }, AUTO_SAVE_DELAY_MS);
    });
  }

  /**
   * Uploads a CV or certificate file as multipart FormData through the API
   * client. When `retryOf` is given the failed document is removed first.
   */
  async function uploadDocument(file: File, retryOf?: string) {
    setUploadError("");
    if (file.size > 5 * 1024 * 1024 || !/\.(pdf|doc|docx)$/i.test(file.name)) {
      setUploadError("Upload a PDF, DOC, or DOCX file under 5 MB.");
      return;
    }
    if (!profile) {
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("name", file.name);
      const kind = file.name.toLowerCase().includes("cv") ? "CV" : "CERTIFICATE";
      formData.append("kind", kind);
      const document = await apiRequest<Document>("/v1/me/documents", {
        method: "POST",
        body: formData,
      });
      if (retryOf) {
        await apiRequest(`/v1/me/documents/${encodeURIComponent(retryOf)}`, { method: "DELETE" });
      }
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
  }

  /**
   * Removes a document from the profile and persists the change.
   */
  async function removeDocument(id: string) {
    if (!profile) {
      return;
    }
    await apiRequest(`/v1/me/documents/${encodeURIComponent(id)}`, { method: "DELETE" });
    await saveDraft({
      documents: profile.documents.filter((item) => item.id !== id),
    });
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
    removeDocument,
    setUploadError,
    setMessage,
    setSaveError,
  };
}
