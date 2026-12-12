import type {
  ActiveRole,
  DocumentStatus,
  DocumentType,
  EmployerVerificationStatus,
  Role,
} from "../../generated/prisma/enums.js";

/** Relations loaded with every user returned by the auth service. */
export const userInclude = {
  roles: true,
  seekerProfile: { include: { skills: { include: { skill: true } } } },
  ownedEmployers: { orderBy: { createdAt: "asc" as const } },
  documents: { orderBy: { createdAt: "asc" as const } },
} as const;

type SeekerProfileInput = {
  id: string;
  userId: string;
  version: number;
  fullName: string;
  phone: string | null;
  location: string | null;
  experience: string | null;
  education: string | null;
  needsAccommodation: boolean;
  accommodationSharing: string | null;
  maxDistanceKind: string | null;
  maxDistanceKm: number | null;
  availableFrom: Date | null;
  preferredCategories: string[];
  skills: { skill: { name: string } }[];
};

export type UserInput = {
  id: string;
  email: string;
  activeRole: ActiveRole;
  emailVerifiedAt: Date | null;
  roles: { role: Role }[];
  seekerProfile: SeekerProfileInput | null;
  ownedEmployers: {
    id: string;
    name: string;
    verificationStatus: EmployerVerificationStatus;
  }[];
  documents: {
    id: string;
    name: string;
    type: DocumentType;
    size: number;
    status: DocumentStatus;
  }[];
};

export type SerializedUser = ReturnType<typeof serializeUser>;

/** Serializes a user and their active profile for the session and auth responses. */
export function serializeUser(user: UserInput) {
  const seekerProfile = user.seekerProfile
    ? {
        id: user.seekerProfile.id,
        userId: user.seekerProfile.userId,
        version: user.seekerProfile.version,
        fullName: user.seekerProfile.fullName,
        phone: user.seekerProfile.phone ?? "",
        location: user.seekerProfile.location ?? "",
        email: user.email,
        needsAccommodation: user.seekerProfile.needsAccommodation,
        accommodationSharing: (user.seekerProfile.accommodationSharing ?? "either") as
          "shared_ok" | "private_only" | "either",
        maxDistanceKind: (user.seekerProfile.maxDistanceKind ?? "km") as
          "on_site" | "walking" | "km",
        maxDistanceKm: user.seekerProfile.maxDistanceKm ?? 0,
        availableFrom: user.seekerProfile.availableFrom
          ? user.seekerProfile.availableFrom.toISOString().slice(0, 10)
          : "",
        education: user.seekerProfile.education ?? "",
        experience: user.seekerProfile.experience ?? "",
        skills: user.seekerProfile.skills.map((entry) => entry.skill.name),
        preferredCategories: user.seekerProfile.preferredCategories,
        documents: user.documents
          .filter((document) => document.type !== "OTHER")
          .map((document) => ({
            id: document.id,
            name: document.name,
            type: document.type as "CV" | "CERTIFICATE",
            size: document.size,
            status: document.status,
          })),
      }
    : undefined;

  const employer = user.ownedEmployers[0];

  return {
    id: user.id,
    email: user.email,
    roles: user.roles.map((entry) => entry.role.toLowerCase() as "seeker" | "employer" | "admin"),
    activeRole: user.activeRole.toLowerCase() as "seeker" | "employer" | "admin",
    emailVerified: user.emailVerifiedAt !== null,
    ...(seekerProfile ? { seekerProfile } : {}),
    ...(employer ? { employerProfileId: employer.id } : {}),
    ...(employer && employer.verificationStatus === "NOT_SUBMITTED"
      ? { pendingBusinessName: employer.name }
      : {}),
  };
}
