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
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value);
      }}
    >
      <label className="relative flex-1">
        <Search className="absolute left-3 top-3 size-5 text-muted" />
        <Input
          aria-label="Search jobs"
          className="pl-10"
          placeholder="Search roles, skills or employers"
          value={value}
          onChange={(event) => setState({ ...state, value: event.target.value })}
        />
      </label>
      <Button type="submit">Search</Button>
    </form>
  );
}
