"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { Button, EmptyState, ErrorState, PageHeader, Skeleton } from "@/components/ui";
import { DAY_MS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { listNotifications, markRead } from "@/services/seeker";
import type { Notification } from "@/types";

type Group = "TODAY" | "YESTERDAY" | "EARLIER";

function groupFor(createdAt: string): Group {
  const day = new Date(createdAt);
  day.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (day.getTime() === today.getTime()) {
    return "TODAY";
  }
  if (day.getTime() === today.getTime() - DAY_MS) {
    return "YESTERDAY";
  }
  return "EARLIER";
}

function timeLabel(createdAt: string, group: Group) {
  if (group === "EARLIER") {
    return formatDate(createdAt);
  }
  return formatDate(createdAt, { hour: "numeric", minute: "2-digit" });
}

export default function Notifications() {
  const queryClient = useQueryClient();
  const [items, setItems] = useState<Notification[]>();
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    return listNotifications()
      .then((next) => {
        setItems([...next]);
        setError(false);
      })
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function refresh() {
    await load();
    queryClient.invalidateQueries({ queryKey: ["unread-count"] });
  }

  async function open(item: Notification) {
    if (!item.read) {
      await markRead(item.id);
      await refresh();
    }
  }

  async function markAll() {
    const unread = (items ?? []).filter((item) => !item.read);
    await Promise.all(unread.map((item) => markRead(item.id)));
    await refresh();
  }

  if (error) {
    return <ErrorState onRetry={load} />;
  }
  if (!items) {
    return <Skeleton className="h-80" />;
  }

  const unread = items.some((item) => !item.read);
  const groups: Group[] = ["TODAY", "YESTERDAY", "EARLIER"];

  return (
    <div className="grid gap-8">
      <PageHeader
        eyebrow="UPDATES"
        title="Notifications"
        actions={
          unread ? (
            <Button variant="ghost" onClick={() => void markAll()}>
              MARK ALL AS READ
            </Button>
          ) : undefined
        }
      />
      {items.length ? (
        <div className="grid gap-7">
          {groups.map((group) => {
            const groupItems = items.filter((item) => groupFor(item.createdAt) === group);
            if (!groupItems.length) {
              return null;
            }
            return (
              <section key={group} className="grid gap-3">
                <h2 className="label-caps text-[11px] font-bold tracking-[.14em]">{group}</h2>
                <div data-reveal-children="" className="border-t border-border">
                  {groupItems.map((item) => {
                    const body = (
                      <div className="flex items-start gap-3 px-1 py-4">
                        {!item.read && (
                          <>
                            <span className="sr-only">Unread</span>
                            <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 bg-accent" />
                          </>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-[15px] font-semibold">{item.title}</p>
                          <p className="mt-1 text-[14px] text-secondary">{item.message}</p>
                        </div>
                        <time dateTime={item.createdAt} className="shrink-0 text-[13px] text-muted">
                          {timeLabel(item.createdAt, group)}
                        </time>
                      </div>
                    );

                    return item.href ? (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => void open(item)}
                        className="block border-b border-border hover:bg-surface"
                      >
                        {body}
                      </Link>
                    ) : (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => void open(item)}
                        className="block w-full border-b border-border text-left hover:bg-surface"
                      >
                        {body}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No notifications yet"
          message="We'll tell you here when an employer moves your application."
        />
      )}
    </div>
  );
}
