import { Suspense } from "react";

import { PublicShell } from "@/components/shells";
import { getEmployer } from "@/services/seeker";
import { pageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

import EmployerProfileClient from "./page-client";
import EmployerProfileSkeleton from "./page-skeleton";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const employer = getEmployer(id);
    return pageMetadata(
      `${employer.name} — DX Connect`,
      `Open jobs and worker reviews for ${employer.name} in ${employer.location}.`,
    );
  } catch (error) {
    void error;
    return pageMetadata("Employer not found", "This employer does not exist.", true);
  }
}

export default function EmployerProfile() {
  return (
    <PublicShell>
      <Suspense fallback={<EmployerProfileSkeleton />}>
        <EmployerProfileClient />
      </Suspense>
    </PublicShell>
  );
}
