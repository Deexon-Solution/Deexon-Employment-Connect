"use client";

import { useState } from "react";

import { Search } from "lucide-react";

import { Button, Input } from "@/components/ui";

export function JobSearchForm({
  initialValue,
  onSearch,
}: {
  initialValue: string;
  onSearch: (value: string) => void;
}) {
  const [state, setState] = useState({ initial: initialValue, value: initialValue });
  if (state.initial !== initialValue) {
    setState({ initial: initialValue, value: initialValue });
  }
  const value = state.initial === initialValue ? state.value : initialValue;

  return (
    <form
      className="flex flex-wrap border border-ink bg-surface"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value);
      }}
    >
      <label className="flex min-w-0 flex-1 items-center gap-3 px-[18px] max-[639px]:basis-full">
        <span className="sr-only">Search jobs</span>
        <Search className="size-4 shrink-0 text-ink" aria-hidden="true" />
        <Input
          className="min-w-0 border-0 bg-transparent px-0 text-[15px] shadow-none"
          placeholder="Job title, skill or employer"
          value={value}
          onChange={(event) => setState({ ...state, value: event.target.value })}
        />
      </label>
      <Button
        type="submit"
        className="max-[639px]:w-full max-[639px]:border-t max-[639px]:border-border"
      >
        Find jobs →
      </Button>
    </form>
  );
}
