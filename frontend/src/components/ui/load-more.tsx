"use client";

import { Button } from "./button";

export function LoadMore({
  hasMore,
  loading,
  onClick,
  label = "Load more",
}: {
  hasMore: boolean;
  loading?: boolean;
  onClick: () => void;
  label?: string;
}) {
  if (!hasMore) {
    return null;
  }
  return (
    <div className="mt-6 flex justify-center">
      <Button variant="outline" loading={loading} onClick={onClick}>
        {label}
      </Button>
    </div>
  );
}
