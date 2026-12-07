"use client";

import { useCallback, useEffect, useState } from "react";
import { getNotificationPreferences, updateNotificationPreferences } from "@/services/seeker";
import { Card, Checkbox, ErrorState, Skeleton } from "@/components/ui";
import type { NotificationPreference } from "@/types";

export default function NotificationSettings() {
  const [items, setItems] = useState<NotificationPreference[]>();
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState("");

  const load = useCallback(() => {
    getNotificationPreferences()
      .then((next) => {
        setItems(next);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function update(event: NotificationPreference, enabled: boolean) {
    const next = items?.map((current) =>
      current.event === event.event ? { ...current, enabled } : current,
    );
    if (!next) {
      return;
    }
    setItems(next);
    try {
      await updateNotificationPreferences(next);
      setSaveError("");
    } catch {
      setSaveError("Unable to save notification preferences.");
      load();
    }
  }

  if (loadError) {
    return <ErrorState onRetry={load} />;
  }
  if (!items) {
    return <Skeleton className="h-80" />;
  }

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Settings</p>
      <h1 className="mt-3 text-4xl">Notification preferences</h1>
      <Card className="mt-8 max-w-2xl">
        <div className="grid gap-5">
          {items.map((item) => (
            <div key={item.event} className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">{item.label}</p>
                {item.locked && <p className="mt-1 text-sm text-muted">{item.explanation}</p>}
              </div>
              <Checkbox
                aria-label={item.label}
                checked={item.enabled}
                disabled={item.locked}
                onChange={(event) => void update(item, event.target.checked)}
              />
            </div>
          ))}
        </div>
      </Card>
      {saveError && (
        <p className="mt-4 text-sm text-danger" role="alert">
          {saveError}
        </p>
      )}
    </div>
  );
}
