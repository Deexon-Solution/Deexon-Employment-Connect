import type { Metadata } from "next";
import { isNotFoundError } from "@/lib/errors";
import { pageMetadata } from "@/lib/metadata";
import { getVacancy } from "@/services/seeker";
import { SignedInRedirect } from "@/components/layout/signed-in-redirect";
import PageClient from "./page-client";

type Props = { params: Promise<{ slug: string }> };

async function vacancyMetadata(slug: string): Promise<Metadata> {
  "use cache";
  try {
    const vacancy = await getVacancy(slug);
    return pageMetadata(vacancy.title, vacancy.description.slice(0, 160));
  } catch (error) {
    if (isNotFoundError(error)) {
      return pageMetadata(
        "Vacancy not found",
        "This vacancy does not exist or has been removed.",
        true,
      );
    }
    throw error;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return vacancyMetadata(slug);
}

export default function PublicVacancyDetail() {
  return (
    <>
      <SignedInRedirect mode="seeker-jobs" />
      <PageClient />
    </>
  );
}
