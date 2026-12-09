"use client";

import type { ReactNode } from "react";

import { Button, Card } from "@/components/ui";

export function ProfileSection({
  id,
  title,
  children,
  onSave,
  saving,
}: {
  id: string;
  title: string;
  children: ReactNode;
  onSave: () => void;
  saving: boolean;
}) {
  return (
    <Card className="scroll-mt-24">
      <h2 id={id} className="font-display text-[28px] uppercase leading-none">
        {title}
      </h2>
      <div className="mt-5 grid gap-4">{children}</div>
      <div className="mt-5 flex justify-end">
        <Button variant="outline" loading={saving} onClick={onSave}>
          SAVE
        </Button>
      </div>
    </Card>
  );
}
