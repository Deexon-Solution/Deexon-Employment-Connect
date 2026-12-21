"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button, ButtonLink, Card, ErrorState, Skeleton, Switch, Toast } from "@/components/ui";
import { employerKeys } from "@/services/employer/query-keys";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "@/services/employer/settings";
import type { EmployerNotificationPreference } from "@/types";

import { EMPLOYER_ROUTES } from "../employer-routes";

type SettingsNotificationsProps = {
  /** Scopes the saved preferences to the signed-in employer. */
  userId: string;
  /** Shows the toggles only after a business profile exists. */
  hasProfile: boolean;
};

/** Returns the save error message, falling back when the error has no message. */
function getSaveError(error: unknown) {
  return error instanceof Error ? error.message : "Unable to save notification settings.";
}

/** Explains that notifications need a business profile before they can be chosen. */
function NoBusinessProfile() {
  return (
    <Card>
      <h2 className="font-display text-[28px] uppercase leading-none">Notifications</h2>
      <p className="mt-4 text-sm text-secondary">
        Set up your business profile to choose which hiring updates you receive.
      </p>
      <ButtonLink href={EMPLOYER_ROUTES.setup} variant="ghost" className="mt-3">
        SET UP YOUR BUSINESS →
      </ButtonLink>
    </Card>
  );
}

type PreferenceListProps = {
  /** Supplies the saved preferences with their current toggle state. */
  preferences: EmployerNotificationPreference[];
  /** Applies a changed toggle until the employer saves. */
  onToggle: (preference: EmployerNotificationPreference, enabled: boolean) => void;
};

/** Renders one labelled switch for every notification event. */
function PreferenceList({ preferences, onToggle }: PreferenceListProps) {
  return (
    <div className="mt-5 grid divide-y divide-border">
      {preferences.map((preference) => (
        <div key={preference.event} className="grid gap-1 py-4 first:pt-0 last:pb-0">
          <Switch
            checked={preference.enabled}
            label={preference.label}
            onChange={(checked) => onToggle(preference, checked)}
          />
          {preference.explanation && (
            <p className="pl-14 text-[13px] text-muted">{preference.explanation}</p>
          )}
        </div>
      ))}
    </div>
  );
}

/** Saves which hiring updates the employer wants to receive. */
export function SettingsNotifications({ userId, hasProfile }: SettingsNotificationsProps) {
  const queryClient = useQueryClient();
  const keys = employerKeys.forUser(userId);
  const [draft, setDraft] = useState<EmployerNotificationPreference[] | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const query = useQuery({
    queryKey: keys.notificationPreferences,
    queryFn: getNotificationPreferences,
    enabled: hasProfile,
  });
  const mutation = useMutation({
    mutationFn: updateNotificationPreferences,
    onSuccess: (next) => {
      queryClient.setQueryData(keys.notificationPreferences, next);
      setDraft(next);
      setToast("Notification settings saved.");
    },
  });
  const preferences = draft ?? query.data ?? null;

  if (!hasProfile) {
    return <NoBusinessProfile />;
  }
  if (query.isError) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  if (!preferences) {
    return <Skeleton className="h-80" />;
  }

  /** Applies a toggle change until the employer saves it. */
  function handleToggle(target: EmployerNotificationPreference, enabled: boolean) {
    setDraft((current) =>
      (current ?? query.data ?? []).map((preference) =>
        preference.event === target.event ? { ...preference, enabled } : preference,
      ),
    );
  }

  /** Sends every current toggle to the settings service in one save. */
  function handleSave() {
    if (!preferences) {
      return;
    }
    mutation.mutate(preferences.map(({ event, enabled }) => ({ event, enabled })));
  }

  return (
    <Card>
      <h2 className="font-display text-[28px] uppercase leading-none">Notifications</h2>
      <p className="mt-2 text-sm text-secondary">Choose which updates you receive.</p>
      <PreferenceList preferences={preferences} onToggle={handleToggle} />
      <div className="mt-6 flex justify-end">
        <Button loading={mutation.isPending} onClick={handleSave}>
          SAVE
        </Button>
      </div>
      <Toast
        message={mutation.isError ? getSaveError(mutation.error) : (toast ?? undefined)}
        tone={mutation.isError ? "error" : "status"}
        onDismiss={() => {
          mutation.reset();
          setToast(null);
        }}
      />
    </Card>
  );
}
