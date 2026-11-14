"use client";
import { Suspense, useEffect, useState } from "react"; import { useParams } from "next/navigation"; import { getVacancy } from "@/services/seeker"; import { VacancyDetail } from "@/components/vacancies"; import { ErrorState, Skeleton } from "@/components/ui"; import type { Vacancy } from "@/types";
function SeekerVacancy() { const { slug } = useParams<{ slug: string }>(); const [vacancy, setVacancy] = useState<Vacancy | null>(); useEffect(() => { getVacancy(slug).then(setVacancy); }, [slug]); if (vacancy === undefined) return <Skeleton className="h-96" />; if (!vacancy) return <ErrorState />; return <VacancyDetail vacancy={vacancy} />; }
export default function SeekerVacancyDetail() { return <Suspense fallback={<Skeleton className="h-96" />}><SeekerVacancy /></Suspense>; }
