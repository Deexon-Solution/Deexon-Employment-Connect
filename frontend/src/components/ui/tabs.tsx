"use client";

import { useId, useRef } from "react";
import { cn } from "./cn";
import { toTitleCase } from "./title-case";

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
        "flex w-full max-w-full gap-1 overflow-x-auto rounded-full bg-surface-sunken/70 p-1 sm:w-fit",
        "[scrollbar-width:none]",
        "[&::-webkit-scrollbar]:hidden",
        // On phones, four or more tabs sit in a 2 x 2 block instead of running off the screen.
        tabs.length > 3 && "max-[639px]:grid max-[639px]:grid-cols-2 max-[639px]:rounded-[22px]",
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
            "min-h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold max-[639px]:flex-1 max-[639px]:px-3",
            "transition-[color,background-color,box-shadow] duration-300",
            active === tab.id
              ? "bg-surface-raised text-ink shadow-[0_1px_3px_rgb(21_20_19/0.12)]"
              : "text-muted hover:text-ink",
          )}
        >
          {toTitleCase(tab.label)}
        </button>
      ))}
    </div>
  );
}
