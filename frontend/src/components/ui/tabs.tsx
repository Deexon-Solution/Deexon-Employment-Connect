"use client";

import { useId, useRef } from "react";
import { cn } from "./cn";

/** Use to switch between related views without leaving the current page. */
export function Tabs({
  tabs,
  active,
  onChange,
  id,
  label = "Views",
  className,
}: {
  tabs: Array<{ id: string; label: string }>;
  active: string;
  onChange: (id: string) => void;
  id?: string;
  label?: string;
  className?: string;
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
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "flex gap-6 overflow-x-auto border-b border-border [scrollbar-width:none]",
        "[&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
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
            "min-h-11 shrink-0 whitespace-nowrap border-b-2 px-1 pb-2 pt-3 label-caps",
            active === tab.id ? "border-ink font-bold text-ink" : "border-transparent text-muted",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
