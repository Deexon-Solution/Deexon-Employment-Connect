"use client";

import { Button } from "./button";

/** Use to progressively reveal more results in a list. */
export function LoadMore({
  hasMore,
  loading,
  onClick,
  label = "Load more",
  shown,
  total,
}: {
  hasMore: boolean;
  loading?: boolean;
  onClick: () => void;
  label?: string;
  shown?: number;
  total?: number;
}) {
  if (!hasMore) {
    return null;
  }
  const resultCount = shown !== undefined && total !== undefined ? ` · ${shown} OF ${total}` : "";
  return (
    <div className="mt-6 flex justify-center">
      <Button variant="outline" loading={loading} onClick={onClick}>
        {label}
        {resultCount}
      </Button>
    </div>
  );
}
