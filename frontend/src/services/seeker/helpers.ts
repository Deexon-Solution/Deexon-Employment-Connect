import { applications, demoSeeker, notificationPreferences, notifications } from "@/mocks/seeker";
import { mockUsers } from "@/mocks/users";
import { MOCK_DELAY_MS } from "@/lib/constants";
import { getMockSession } from "@/services/mock-session";
import type {
  Application,
  Notification,
  NotificationPreference,
  PlacementConfirmations,
  SeekerProfile,
  Vacancy,
  VacancyFilters,
} from "@/types";

export const wait = <T>(value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), MOCK_DELAY_MS));

export const saved = new Set<string>(["vac-1", "vac-5"]);

const demoInbox = [...notifications];
const seekerInboxes = new Map<string, Notification[]>();

/** Records both sides as confirmed for placements that start confirmed in the fixtures. */
function seedPlacementConfirmations() {
  const confirmations = new Map<string, Partial<Record<keyof PlacementConfirmations, string>>>();
  for (const { placement } of applications) {
    if (!placement?.confirmed || !placement.confirmedAt) {
      continue;
    }
    confirmations.set(placement.id, {
      employer: placement.confirmedAt,
      seeker: placement.confirmedAt,
    });
  }
  return confirmations;
}

export const store: {
  profile: SeekerProfile;
  applications: Application[];
  notifications: Notification[];
  preferences: NotificationPreference[];
  notifySeeker: (userId: string, notification: Notification) => void;
  placementConfirmations: Map<string, Partial<Record<keyof PlacementConfirmations, string>>>;
} = {
  profile: { ...demoSeeker },
  applications: [...applications],
  get notifications() {
    return seekerInboxes.get(currentUserId()) ?? demoInbox;
  },
  preferences: notificationPreferences.map((item) => ({ ...item })),
  notifySeeker(userId, notification) {
    const inbox = seekerInboxes.get(userId) ?? [...demoInbox];
    inbox.unshift(notification);
    seekerInboxes.set(userId, inbox);
  },
  placementConfirmations: seedPlacementConfirmations(),
};

export function currentUserId() {
  return getMockSession()?.userId ?? store.profile.userId;
}

export function isClosed(vacancy: Vacancy) {
  return vacancy.status === "CLOSED" || new Date(vacancy.closingDate).getTime() < Date.now();
}

export function ownedEmployerId() {
  return mockUsers.find((user) => user.id === currentUserId())?.employerProfileId;
}

export function profileFor(): SeekerProfile {
  const userId = currentUserId();
  if (userId === store.profile.userId) {
    return store.profile;
  }
  return mockUsers.find((user) => user.id === userId)?.seekerProfile ?? store.profile;
}

export function isOwnVacancy(vacancy: Vacancy) {
  const owned = ownedEmployerId();
  return !!owned && vacancy.employerId === owned;
}

export function matchesFilters(vacancy: Vacancy, filters: VacancyFilters) {
  if (
    filters.search &&
    !`${vacancy.title} ${vacancy.description}`.toLowerCase().includes(filters.search.toLowerCase())
  )
    return false;
  if (filters.category && vacancy.category !== filters.category) return false;
  if (filters.location && vacancy.location !== filters.location) return false;
  if (filters.jobType && vacancy.jobType !== filters.jobType) return false;
  if (filters.skills?.length && !filters.skills.some((skill) => vacancy.skills.includes(skill)))
    return false;
  if (
    filters.accommodationProvided !== undefined &&
    vacancy.accommodation.provided !== filters.accommodationProvided
  )
    return false;
  if (
    filters.accommodationSharing &&
    vacancy.accommodation.sharing !== filters.accommodationSharing
  )
    return false;
  if (filters.accommodationCost && vacancy.accommodation.cost !== filters.accommodationCost)
    return false;
  if (filters.distance && vacancy.accommodation.distance !== filters.distance) return false;
  if (
    filters.maxDistanceKm !== undefined &&
    (vacancy.accommodation.distance !== "km" ||
      (vacancy.accommodation.distanceKm ?? 0) > filters.maxDistanceKm)
  )
    return false;
  return true;
}
