"use client";

import { useCallback, useEffect, useState } from "react";

import { Button, Card, ErrorState, PageHeader, Skeleton, Switch, Toast } from "@/components/ui";
import { getNotificationPreferences, updateNotificationPreferences } from "@/services/seeker";
import type { NotificationPreference } from "@/types";

export default function NotificationSettings() {
  const [items, setItems] = useState<NotificationPreference[]>();
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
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

  function toggle(target: NotificationPreference, enabled: boolean) {
    setItems((current) =>
      current?.map((item) => (item.event === target.event ? { ...item, enabled } : item)),
    );
  }

  async function save() {
    if (!items) {
      return;
    }
    setSaving(true);
    try {
      const next = await updateNotificationPreferences(items);
      setItems(next);
      setSaveError("");
      setToast("Saved.");
    } catch (caught) {
      setSaveError(
        caught instanceof Error ? caught.message : "Unable to save notification preferences.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loadError) {
    return <ErrorState onRetry={load} />;
  }
  if (!items) {
    return <Skeleton className="h-80" />;
  }

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow="SETTINGS" title="Notifications" />
      <Card className="max-w-2xl">
        <div className="grid divide-y divide-border">
          {items.map((item) => (
            <div key={item.event} className="grid gap-1 py-4 first:pt-0 last:pb-0">
              <Switch
                checked={item.enabled}
                disabled={item.locked}
                label={item.label}
                onChange={(checked) => toggle(item, checked)}
              />
              {item.explanation && (
                <p className="pl-14 text-[13px] text-muted">{item.explanation}</p>
              )}
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <Button loading={saving} onClick={() => void save()}>
            SAVE
          </Button>
        </div>
      </Card>
      <Toast
        message={saveError || toast}
        tone={saveError ? "error" : "status"}
        onDismiss={() => {
          setToast("");
          setSaveError("");
        }}
      />
    </div>
  );
}
