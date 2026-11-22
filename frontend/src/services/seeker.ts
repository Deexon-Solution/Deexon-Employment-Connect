import { applications, demoSeeker, employers, notificationPreferences, notifications, reviews, skills, vacancies } from "@/mocks/seeker";
import { mockUsers } from "@/mocks/users";
import { canTransition } from "@/lib/status-transitions";
import type { Application, ApplicationStatus, NotificationPreference, Review, SeekerProfile, Vacancy, VacancyFilters } from "@/types";
const wait = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 180));
export type ReviewablePlacement = { id: string; employerId: string; employerName: string; vacancyTitle: string; confirmedAt?: string };
const saved = new Set<string>(["vac-1", "vac-5"]);
let profile = { ...demoSeeker };
let localApplications = [...applications];
const localNotifications = [...notifications];
let localPreferences = notificationPreferences.map((item) => ({ ...item }));

function isClosed(vacancy: Vacancy) { return vacancy.status === "CLOSED" || new Date(vacancy.closingDate).getTime() < Date.now(); }
function ownedEmployerId(seekerId?: string) { if (!seekerId) return undefined; return mockUsers.find((user) => user.id === seekerId)?.employerProfileId; }
function profileFor(seekerId?: string): SeekerProfile | undefined { if (!seekerId || seekerId === profile.userId) return profile; return mockUsers.find((user) => user.id === seekerId)?.seekerProfile ?? profile; }
function isOwnVacancy(vacancy: Vacancy, seekerId?: string) { const owned = ownedEmployerId(seekerId); return !!owned && vacancy.employerId === owned; }
function matchesFilters(vacancy: Vacancy, filters: VacancyFilters) {
  if (filters.search && !`${vacancy.title} ${vacancy.description}`.toLowerCase().includes(filters.search.toLowerCase())) return false;
  if (filters.category && vacancy.category !== filters.category) return false;
  if (filters.location && vacancy.location !== filters.location) return false;
  if (filters.jobType && vacancy.jobType !== filters.jobType) return false;
  if (filters.skills?.length && !filters.skills.some((skill) => vacancy.skills.includes(skill))) return false;
  if (filters.accommodationProvided !== undefined && vacancy.accommodation.provided !== filters.accommodationProvided) return false;
  if (filters.accommodationSharing && vacancy.accommodation.sharing !== filters.accommodationSharing) return false;
  if (filters.accommodationCost && vacancy.accommodation.cost !== filters.accommodationCost) return false;
  if (filters.distance && vacancy.accommodation.distance !== filters.distance) return false;
  if (filters.maxDistanceKm !== undefined && (vacancy.accommodation.distance !== "km" || (vacancy.accommodation.distanceKm ?? 0) > filters.maxDistanceKm)) return false;
  return true;
}
export async function listVacancies(filters: VacancyFilters = {}, viewerId?: string) { const owned = ownedEmployerId(viewerId);
  const result = vacancies.filter((vacancy) => matchesFilters(vacancy, filters));
  return wait(result.map((vacancy) => ({ ...vacancy, ownVacancy: !!owned && vacancy.employerId === owned })));
}
export async function getVacancy(slugOrId: string) { return wait(vacancies.find((item) => item.id === slugOrId || item.slug === slugOrId)); }
export async function getMatches(showAll = false, viewerId?: string, filters: VacancyFilters = {}) { const viewer = profileFor(viewerId) ?? profile; const viewerKey = viewerId ?? profile.userId; const owned = ownedEmployerId(viewerId); const applied = new Set(localApplications.filter((item) => item.seekerId === viewerKey).map((item) => item.vacancyId)); const result = vacancies.filter((item) => matchesFilters(item, filters)).filter((item) => !isClosed(item) && !applied.has(item.id)).filter((item) => !owned || item.employerId !== owned).filter((item) => showAll || !viewer.needsAccommodation || item.accommodation.provided).map((item) => ({ vacancy: item, score: (viewer.preferredCategories.includes(item.category) ? 4 : 0) + (item.location === viewer.location ? 3 : 0) + item.skills.filter((skill) => viewer.skills.includes(skill)).length + (item.accommodation.provided ? 2 : 0), reasons: [viewer.preferredCategories.includes(item.category) && "Preferred category", item.location === viewer.location && "Near your location", item.skills.some((skill) => viewer.skills.includes(skill)) && "Matches your skills", item.accommodation.provided && "Accommodation provided"].filter(Boolean) as string[] })).sort((a, b) => b.score - a.score); return wait(result); }
export async function saveVacancy(id: string) { if (saved.has(id)) saved.delete(id); else saved.add(id); return wait(saved.has(id)); }
export async function listSavedVacancies(filters: VacancyFilters = {}) { return wait(vacancies.filter((item) => saved.has(item.id) && matchesFilters(item, filters))); }
export async function listSkills() { return wait([...skills].sort((a, b) => a.localeCompare(b))); }
export async function apply(vacancyId: string, seekerId = profile.userId) { const vacancy = vacancies.find((item) => item.id === vacancyId); if (!vacancy) throw new Error("Vacancy not found."); if (isClosed(vacancy)) throw new Error("This vacancy is closed."); if (isOwnVacancy(vacancy, seekerId)) throw new Error("You cannot apply to your own employer's vacancy"); const seeker = profileFor(seekerId); if (!seeker) throw new Error("Profile not found."); const missing: string[] = []; if (!seeker.phone.trim()) missing.push("Phone number"); if (!seeker.location.trim()) missing.push("Location"); if (seeker.skills.length === 0) missing.push("At least one skill"); if (!seeker.documents.some((item) => item.type === "CV" && item.status === "READY")) missing.push("A ready CV"); if (missing.length) throw new Error(`Complete your profile before applying. Missing: ${missing.join(", ")}.`); if (localApplications.some((item) => item.vacancyId === vacancyId && item.seekerId === seekerId)) throw new Error("You have already applied to this vacancy."); const item: Application = { id: `app-${Date.now()}`, vacancyId, seekerId, status: "SUBMITTED", appliedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), statusHistory: [{ status: "SUBMITTED", date: new Date().toISOString() }] }; localApplications = [item, ...localApplications]; return wait(item); }
export async function withdraw(applicationId: string) { const item = localApplications.find((application) => application.id === applicationId); if (!item) throw new Error("Application not found."); if (!canTransition(item.status, "WITHDRAWN")) throw new Error("This application can no longer be withdrawn."); item.status = "WITHDRAWN"; item.updatedAt = new Date().toISOString(); return wait(item); }
export async function listApplications() { return wait(localApplications.filter((item) => item.seekerId === profile.userId)); }
export async function getApplication(id: string) { return wait(localApplications.find((item) => item.id === id)); }
export async function acceptOffer(id: string) { const item = localApplications.find((application) => application.id === id); if (!item?.offer) throw new Error("Offer not found."); if (item.status !== "OFFER" || !canTransition(item.status, "PLACEMENT")) throw new Error("This offer can no longer be accepted."); item.status = "PLACEMENT"; item.placement = { id: `placement-${id}`, confirmed: false }; item.updatedAt = new Date().toISOString(); return wait(item); }
export async function declineOffer(id: string) { const item = localApplications.find((application) => application.id === id); if (!item?.offer) throw new Error("Offer not found."); if (item.status !== "OFFER" || !canTransition(item.status, "OFFER_DECLINED")) throw new Error("This offer can no longer be declined."); item.status = "OFFER_DECLINED"; item.updatedAt = new Date().toISOString(); return wait(item); }
export async function confirmPlacement(id: string) { const item = localApplications.find((application) => application.id === id); if (!item?.placement) throw new Error("Placement not found."); if (item.placement.confirmed) throw new Error("This placement is already confirmed."); if (item.status !== "PLACEMENT" || !canTransition(item.status, "PLACEMENT")) throw new Error("This placement can no longer be confirmed."); item.placement.confirmed = true; item.placement.confirmedAt = new Date().toISOString(); return wait(item); }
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
export async function getUnreadCount() { return wait(localNotifications.filter((item) => !item.read).length); }
export async function markRead(id: string) { const note = localNotifications.find((item) => item.id === id); if (note) note.read = true; return wait(note); }
export function getProfileCompleteness(input: SeekerProfile = profile) {
  const missing: { key: string; label: string; href: string }[] = [];
  if (!input.experience.trim()) missing.push({ key: "experience", label: "About your experience", href: "/seeker/profile" });
  if (input.skills.length === 0) missing.push({ key: "skills", label: "At least one skill", href: "/seeker/profile" });
  if (input.preferredCategories.length === 0) missing.push({ key: "categories", label: "Preferred categories", href: "/seeker/profile" });
  if (!input.education.trim() && !input.experience.trim()) missing.push({ key: "education", label: "Education or experience", href: "/seeker/profile" });
  if (!input.needsAccommodation && input.accommodationSharing === "either") missing.push({ key: "accommodation", label: "Accommodation preference", href: "/seeker/profile" });
  if (!input.availableFrom) missing.push({ key: "availability", label: "Available from date", href: "/seeker/profile" });
  if (!input.phone.trim()) missing.push({ key: "phone", label: "Phone number", href: "/seeker/profile" });
  if (!input.location.trim()) missing.push({ key: "location", label: "Location", href: "/seeker/profile" });
  if (!input.documents.some((item) => item.type === "CV" && item.status === "READY")) missing.push({ key: "cv", label: "A ready CV", href: "/seeker/profile" });
  return { percent: Math.round(((9 - missing.length) / 9) * 100), missing };
}
export async function getProfile() { return wait(profile); }
export async function updateProfile(input: Partial<SeekerProfile>) { profile = { ...profile, ...input }; return wait(profile); }
export async function getNotificationPreferences() { return wait(localPreferences); }
export async function updateNotificationPreferences(input: NotificationPreference[]) { localPreferences = input; return wait(localPreferences); }
export async function searchSkills(query: string) { return wait(skills.filter((skill) => skill.toLowerCase().includes(query.toLowerCase())).slice(0, 10)); }
export function getEmployer(id: string) { return employers.find((employer) => employer.id === id); }
export function getSavedIds() { return saved; }
export function getApplicationStatusLabel(status: ApplicationStatus) { return status.replaceAll("_", " "); }
