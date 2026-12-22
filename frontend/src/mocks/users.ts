import { DEMO_PASSWORD } from "@/services/auth/types";
import type { User } from "@/types";

import { daysFromNow } from "./dates";

export const demoPassword = DEMO_PASSWORD;
export const mockUsers: Array<User & { password: string }> = [
  {
    id: "usr-seeker",
    email: "seeker@demo.com",
    password: demoPassword,
    roles: ["seeker"],
    activeRole: "seeker",
    emailVerified: true,
    seekerProfile: {
      id: "profile-seeker",
      userId: "usr-seeker",
      fullName: "Amara Okafor",
      phone: "+2348012345678",
      email: "seeker@demo.com",
      location: "Lagos",
      needsAccommodation: true,
      accommodationSharing: "shared_ok",
      maxDistanceKind: "km",
      maxDistanceKm: 5,
      availableFrom: daysFromNow(14).slice(0, 10),
      education: "B.Sc. Computer Science",
      experience: "Two years building web interfaces.",
      skills: ["React", "TypeScript"],
      preferredCategories: ["Technology"],
      documents: [
        { id: "doc-cv", name: "amara-okafor-cv.pdf", type: "CV", size: 420000, status: "READY" },
      ],
      educationHistory: [],
    },
  },
  {
    id: "usr-both",
    email: "both@demo.com",
    password: demoPassword,
    roles: ["seeker", "employer"],
    activeRole: "seeker",
    emailVerified: true,
    employerProfileId: "emp-lagos-works",
    seekerProfile: {
      id: "profile-both",
      userId: "usr-both",
      fullName: "Tunde Adeyemi",
      phone: "+2348098765432",
      email: "both@demo.com",
      location: "Lagos",
      needsAccommodation: false,
      accommodationSharing: "either",
      maxDistanceKind: "km",
      maxDistanceKm: 10,
      availableFrom: daysFromNow(14).slice(0, 10),
      education: "B.Sc. Business Administration",
      experience: "Three years in operations.",
      skills: ["Communication", "Project management"],
      preferredCategories: ["Operations"],
      documents: [
        { id: "doc-cv-both", name: "tunde-cv.pdf", type: "CV", size: 300000, status: "READY" },
      ],
      educationHistory: [],
    },
  },
  {
    id: "usr-employer",
    email: "employer@demo.com",
    password: demoPassword,
    roles: ["employer"],
    activeRole: "employer",
    emailVerified: true,
    employerProfileId: "emp-abuja-care",
  },
  {
    id: "usr-admin",
    email: "admin@demo.com",
    password: demoPassword,
    roles: ["admin"],
    activeRole: "admin",
    emailVerified: true,
  },
];
