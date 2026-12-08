// The team can add licensed image paths to src when approved.
export type LandingImage = {
  id: string;
  alt: string;
  src: string | null;
};

export const landingImages = {
  heroMain: {
    id: "hero-main",
    alt: "View from a train window across open land",
    src: null,
  },
  heroWorkplace: {
    id: "hero-workplace",
    alt: "A welcoming workplace",
    src: null,
  },
  heroStaffRoom: {
    id: "hero-staff-room",
    alt: "A staff room",
    src: null,
  },
  profileStep: {
    id: "profile-step",
    alt: "A job seeker creating a profile on a phone",
    src: null,
  },
  offerStep: {
    id: "offer-step",
    alt: "A staff room shown with a job offer",
    src: null,
  },
  moveStep: {
    id: "move-step",
    alt: "A worker on their first day at work",
    src: null,
  },
  storyPortrait: {
    id: "story-portrait",
    alt: "A worker sharing their story",
    src: null,
  },
  cityLagos: {
    id: "city-lagos",
    alt: "A view of Lagos",
    src: null,
  },
  cityAbuja: {
    id: "city-abuja",
    alt: "A view of Abuja",
    src: null,
  },
  cityPortHarcourt: {
    id: "city-port-harcourt",
    alt: "A view of Port Harcourt",
    src: null,
  },
  cityKano: {
    id: "city-kano",
    alt: "A view of Kano",
    src: null,
  },
  numbers: {
    id: "numbers",
    alt: "A photo texture for the section numbers",
    src: null,
  },
} satisfies Record<string, LandingImage>;
