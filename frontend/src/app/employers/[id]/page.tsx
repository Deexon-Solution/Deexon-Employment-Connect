import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PublicShell } from "@/components/shells";
import { isNotFoundError } from "@/lib/errors";
import { pageMetadata } from "@/lib/metadata";
import { fetchEmployer } from "@/services/seeker";
import type { Metadata } from "next";

import EmployerProfileClient from "./page-client";
import EmployerProfileSkeleton from "./page-skeleton";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const employer = await fetchEmployer(id);
    return pageMetadata(
      `${employer.name} — DX Connect`,
      `Open jobs and worker reviews for ${employer.name} in ${employer.location}.`,
    );
  } catch (error) {
    if (isNotFoundError(error)) {
      notFound();
    }
    throw error;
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
