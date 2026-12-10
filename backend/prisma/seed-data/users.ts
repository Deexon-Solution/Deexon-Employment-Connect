import {
  ActiveRole,
  DocumentStatus,
  DocumentType,
  Role,
} from "../../src/generated/prisma/enums.js";
import { daysFromNow } from "./helpers.js";

export type SeedUser = {
  id: string;
  email: string;
  activeRole: ActiveRole;
  roles: Role[];
};

const demoUsers: SeedUser[] = [
  {
    id: "usr-seeker",
    email: "seeker@demo.com",
    activeRole: ActiveRole.SEEKER,
    roles: [Role.SEEKER],
  },
  {
    id: "usr-both",
    email: "both@demo.com",
    activeRole: ActiveRole.SEEKER,
    roles: [Role.SEEKER, Role.EMPLOYER],
  },
  {
    id: "usr-employer",
    email: "employer@demo.com",
    activeRole: ActiveRole.EMPLOYER,
    roles: [Role.EMPLOYER],
  },
  {
    id: "usr-admin",
    email: "admin@demo.com",
    activeRole: ActiveRole.ADMIN,
    roles: [Role.ADMIN],
  },
];

const ownerUsers: SeedUser[] = ["rivers", "ibadan", "kano"].map((city) => ({
  id: `usr-owner-${city}`,
  email: `owner-${city}@demo.com`,
  activeRole: ActiveRole.EMPLOYER,
  roles: [Role.EMPLOYER],
}));

const reviewerUsers: SeedUser[] = Array.from({ length: 12 }, (_, index) => {
  const number = index + 2;
  return {
    id: `usr-reviewer-${number}`,
    email: `reviewer-${number}@demo.com`,
    activeRole: ActiveRole.SEEKER,
    roles: [Role.SEEKER],
  };
});

export const users: SeedUser[] = [...demoUsers, ...ownerUsers, ...reviewerUsers];

export const userRoles = users.flatMap((user) =>
  user.roles.map((role) => ({ userId: user.id, role })),
);

export const seekerProfiles = [
  {
    id: "profile-seeker",
    userId: "usr-seeker",
    fullName: "Amara Okafor",
    phone: "+2348012345678",
    location: "Lagos",
    needsAccommodation: true,
    accommodationSharing: "shared_ok",
    maxDistanceKind: "km",
    maxDistanceKm: 5,
    availableFrom: daysFromNow(14),
    education: "B.Sc. Computer Science",
    experience: "Two years building web interfaces.",
    preferredCategories: ["Technology"],
  },
  {
    id: "profile-both",
    userId: "usr-both",
    fullName: "Tunde Adeyemi",
    phone: "+2348098765432",
    location: "Lagos",
    needsAccommodation: false,
    accommodationSharing: "either",
    maxDistanceKind: "km",
    maxDistanceKm: 10,
    availableFrom: daysFromNow(14),
    education: "B.Sc. Business Administration",
    experience: "Three years in operations.",
    preferredCategories: ["Operations"],
  },
];

export const seekerSkillsByProfile: Record<string, string[]> = {
  "profile-seeker": ["React", "TypeScript", "JavaScript"],
  "profile-both": ["Communication", "Project management"],
};

export const documents = [
  {
    id: "doc-cv",
    ownerUserId: "usr-seeker",
    name: "amara-okafor-cv.pdf",
    type: DocumentType.CV,
    size: 420_000,
    status: DocumentStatus.READY,
    mimeType: "application/pdf",
    storageKey: "demo/doc-cv.pdf",
  },
  {
    id: "doc-cv-both",
    ownerUserId: "usr-both",
    name: "tunde-cv.pdf",
    type: DocumentType.CV,
    size: 300_000,
    status: DocumentStatus.READY,
    mimeType: "application/pdf",
    storageKey: "demo/doc-cv-both.pdf",
  },
];
