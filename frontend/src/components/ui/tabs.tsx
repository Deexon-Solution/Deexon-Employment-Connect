"use client";

import { useId, useRef } from "react";
import { cn } from "./cn";

export function Tabs({
  tabs,
  active,
  onChange,
  id,
}: {
  tabs: Array<{ id: string; label: string }>;
  active: string;
  onChange: (id: string) => void;
  id?: string;
}) {
  const generatedId = useId();
  const baseId = id ?? generatedId;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = tabs.findIndex((tab) => tab.id === active);
    const nextIndex =
      event.key === "ArrowRight"
        ? (currentIndex + 1) % tabs.length
        : event.key === "ArrowLeft"
          ? (currentIndex - 1 + tabs.length) % tabs.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? tabs.length - 1
              : -1;
    if (nextIndex < 0) {
      return;
    }
    event.preventDefault();
    onChange(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div role="tablist" aria-label="Views" className="flex gap-5 border-b border-border">
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          ref={(element) => {
            tabRefs.current[index] = element;
          }}
          id={`${baseId}-tab-${tab.id}`}
          role="tab"
          type="button"
          aria-selected={active === tab.id}
          aria-controls={`${baseId}-panel-${tab.id}`}
          tabIndex={active === tab.id ? 0 : -1}
          onKeyDown={onKeyDown}
          onClick={() => onChange(tab.id)}
          className={cn(
            "border-b-2 px-1 py-3 text-sm",
            active === tab.id ? "border-accent text-foreground" : "border-transparent text-muted",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
