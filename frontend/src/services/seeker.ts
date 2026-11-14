import { applications, demoSeeker, employers, notificationPreferences, notifications, reviews, skills, vacancies } from "@/mocks/seeker";
import type { Application, ApplicationStatus, NotificationPreference, Review, SeekerProfile, Vacancy, VacancyFilters } from "@/types";
const wait = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 180));
export type ReviewablePlacement = { id: string; employerId: string; employerName: string; vacancyTitle: string; confirmedAt?: string };
const saved = new Set<string>(["vac-1", "vac-5"]);
let profile = { ...demoSeeker };
let localApplications = [...applications];
const localNotifications = [...notifications];
let localPreferences = notificationPreferences.map((item) => ({ ...item }));

function isClosed(vacancy: Vacancy) { return vacancy.status === "CLOSED" || new Date(vacancy.closingDate).getTime() < Date.now(); }
export async function listVacancies(filters: VacancyFilters = {}) {
  const result = vacancies.filter((vacancy) => !filters.search || `${vacancy.title} ${vacancy.description}`.toLowerCase().includes(filters.search.toLowerCase())).filter((vacancy) => !filters.category || vacancy.category === filters.category).filter((vacancy) => !filters.location || vacancy.location === filters.location).filter((vacancy) => !filters.jobType || vacancy.jobType === filters.jobType).filter((vacancy) => !filters.skills?.length || filters.skills.some((skill) => vacancy.skills.includes(skill))).filter((vacancy) => filters.accommodationProvided === undefined || vacancy.accommodation.provided === filters.accommodationProvided).filter((vacancy) => !filters.accommodationSharing || vacancy.accommodation.sharing === filters.accommodationSharing).filter((vacancy) => !filters.accommodationCost || vacancy.accommodation.cost === filters.accommodationCost).filter((vacancy) => !filters.maxDistanceKm || (vacancy.accommodation.distanceKm ?? 0) <= filters.maxDistanceKm);
  return wait(result);
}
export async function getVacancy(slugOrId: string) { return wait(vacancies.find((item) => item.id === slugOrId || item.slug === slugOrId)); }
export async function getMatches(showAll = false) { const applied = new Set(localApplications.filter((item) => item.seekerId === profile.userId).map((item) => item.vacancyId)); const result = vacancies.filter((item) => !isClosed(item) && !applied.has(item.id)).filter((item) => showAll || !profile.needsAccommodation || item.accommodation.provided).map((item) => ({ vacancy: item, score: (profile.preferredCategories.includes(item.category) ? 4 : 0) + (item.location === profile.location ? 3 : 0) + item.skills.filter((skill) => profile.skills.includes(skill)).length + (item.accommodation.provided ? 2 : 0), reasons: [profile.preferredCategories.includes(item.category) && "Preferred category", item.location === profile.location && "Near your location", item.skills.some((skill) => profile.skills.includes(skill)) && "Matches your skills", item.accommodation.provided && "Accommodation provided"].filter(Boolean) as string[] })).sort((a, b) => b.score - a.score); return wait(result); }
export async function saveVacancy(id: string) { if (saved.has(id)) saved.delete(id); else saved.add(id); return wait(saved.has(id)); }
export async function listSavedVacancies() { return wait(vacancies.filter((item) => saved.has(item.id))); }
export async function apply(vacancyId: string, seekerId = profile.userId) { const vacancy = vacancies.find((item) => item.id === vacancyId); if (!vacancy) throw new Error("Vacancy not found."); if (isClosed(vacancy)) throw new Error("This vacancy is closed."); if (vacancy.employerId === "emp-lagos-works" && seekerId === "usr-employer") throw new Error("You cannot apply to your own employer vacancy."); if (!profile.documents.some((item) => item.type === "CV" && item.status === "READY")) throw new Error("Complete your profile and upload a CV first."); if (localApplications.some((item) => item.vacancyId === vacancyId && item.seekerId === seekerId)) throw new Error("You have already applied to this vacancy."); const item: Application = { id: `app-${Date.now()}`, vacancyId, seekerId, status: "SUBMITTED", appliedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), statusHistory: [{ status: "SUBMITTED", date: new Date().toISOString() }] }; localApplications = [item, ...localApplications]; return wait(item); }
export async function withdraw(applicationId: string) { const item = localApplications.find((application) => application.id === applicationId); if (!item) throw new Error("Application not found."); if (["OFFER", "PLACEMENT", "REJECTED", "OFFER_DECLINED"].includes(item.status)) throw new Error("This application can no longer be withdrawn."); item.status = "WITHDRAWN"; item.updatedAt = new Date().toISOString(); return wait(item); }
export async function listApplications() { return wait(localApplications.filter((item) => item.seekerId === profile.userId)); }
export async function getApplication(id: string) { return wait(localApplications.find((item) => item.id === id)); }
export async function acceptOffer(id: string) { const item = localApplications.find((application) => application.id === id); if (!item?.offer) throw new Error("Offer not found."); item.status = "PLACEMENT"; item.placement = { id: `placement-${id}`, confirmed: false }; item.updatedAt = new Date().toISOString(); return wait(item); }
export async function declineOffer(id: string) { const item = localApplications.find((application) => application.id === id); if (!item?.offer) throw new Error("Offer not found."); item.status = "OFFER_DECLINED"; item.updatedAt = new Date().toISOString(); return wait(item); }
export async function confirmPlacement(id: string) { const item = localApplications.find((application) => application.id === id); if (!item?.placement) throw new Error("Placement not found."); item.placement.confirmed = true; item.placement.confirmedAt = new Date().toISOString(); return wait(item); }
export async function createReview(input: { placementId: string; employerId: string; rating: number; comment: string }) { if (reviews.some((review) => review.placementId === input.placementId && review.reviewerId === profile.userId)) throw new Error("You already reviewed this placement."); const application = localApplications.find((item) => item.placement?.id === input.placementId); if (!application?.placement?.confirmed) throw new Error("Reviews are available after placement is confirmed."); const review = { id: `review-${Date.now()}`, ...input, reviewerId: profile.userId, status: "VISIBLE" as const, createdAt: new Date().toISOString() }; reviews.push(review); return wait(review); }
export async function listReviewablePlacements() {
  const reviewed = new Set(reviews.filter((review) => review.reviewerId === profile.userId).map((review) => review.placementId));
  const result: ReviewablePlacement[] = [];
  for (const application of localApplications) {
    const placement = application.placement;
    if (application.seekerId !== profile.userId || !placement?.confirmed || reviewed.has(placement.id)) continue;
    const vacancy = vacancies.find((item) => item.id === application.vacancyId);
    const employer = employers.find((item) => item.id === vacancy?.employerId);
    if (!vacancy || !employer) continue;
    result.push({ id: placement.id, employerId: employer.id, employerName: employer.name, vacancyTitle: vacancy.title, confirmedAt: placement.confirmedAt });
  }
  return wait(result);
}
export async function listMyReviews(): Promise<Review[]> { return wait(reviews.filter((review) => review.reviewerId === profile.userId)); }
export async function reportListing(id: string, reason: string) { localNotifications.unshift({ id: `note-${Date.now()}`, title: "Report received", message: `Your report for ${id} was received: ${reason}`, read: false, createdAt: new Date().toISOString(), href: "/seeker/notifications" }); return wait(true); }
export async function listNotifications() { return wait(localNotifications); }
export async function markRead(id: string) { const note = localNotifications.find((item) => item.id === id); if (note) note.read = true; return wait(note); }
export async function getProfile() { return wait(profile); }
export async function updateProfile(input: Partial<SeekerProfile>) { profile = { ...profile, ...input }; return wait(profile); }
export async function getNotificationPreferences() { return wait(localPreferences); }
export async function updateNotificationPreferences(input: NotificationPreference[]) { localPreferences = input; return wait(localPreferences); }
export async function searchSkills(query: string) { return wait(skills.filter((skill) => skill.toLowerCase().includes(query.toLowerCase())).slice(0, 10)); }
export function getEmployer(id: string) { return employers.find((employer) => employer.id === id); }
export function getSavedIds() { return saved; }
export function getApplicationStatusLabel(status: ApplicationStatus) { return status.replaceAll("_", " "); }
