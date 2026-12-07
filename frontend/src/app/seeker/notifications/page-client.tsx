"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { listNotifications, markRead } from "@/services/seeker";
import { Card, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { Notification } from "@/types";

export default function Notifications() {
  const queryClient = useQueryClient();
  const [items, setItems] = useState<Notification[]>();
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    return listNotifications()
      .then((next) => {
        setItems(next);
        setError(false);
      })
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function markAsRead(id: string) {
    try {
      await markRead(id);
      await load();
      queryClient.invalidateQueries({ queryKey: ["unread-count"] });
    } catch {
      setError(true);
    }
  }

  if (error) {
    return <ErrorState onRetry={load} />;
  }
  if (!items) {
    return <Skeleton className="h-80" />;
  }

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Notifications</p>
      <h1 className="mt-3 text-4xl">Updates</h1>
      <div className="mt-8 grid gap-3">
        {items.length ? (
          items.map((item) => (
            <Card key={item.id} className={item.read ? "" : "border-accent bg-accent-soft"}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg">{item.title}</h2>
                  <p className="mt-1 text-secondary">{item.message}</p>
                  <p className="mt-2 text-xs text-muted">
                    <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
                  </p>
                </div>
                {!item.read && (
                  <button className="text-sm underline" onClick={() => void markAsRead(item.id)}>
                    Mark read
                  </button>
                )}
              </div>
              {item.href && (
                <Link
                  href={item.href}
                  className="mt-3 inline-block text-sm text-accent-text underline"
                >
                  View details
                </Link>
              )}
            </Card>
          ))
        ) : (
          <EmptyState title="No notifications" />
        )}
      </div>
    </div>
  );
}
