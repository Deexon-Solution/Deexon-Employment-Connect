/** A landing photo shipped with the site; credits are in public/images/CREDITS.md. */
export type LandingImage = {
  id: string;
  alt: string;
  src: string;
};

/** Every photo on the landing page. */
export const landingImages = {
  heroMain: {
    id: "hero-main",
    alt: "Two colleagues in Lagos looking at a laptop together",
    src: "/images/landing/hero-main.webp",
  },
  heroRoom: {
    id: "hero-room",
    alt: "A bright, tidy bedroom offered with a job",
    src: "/images/landing/hero-room.webp",
  },
  profileStep: {
    id: "profile-step",
    alt: "A job seeker on a phone call",
    src: "/images/landing/step-profile.webp",
  },
  offerStep: {
    id: "offer-step",
    alt: "A calm, simple bedroom",
    src: "/images/landing/step-offer.webp",
  },
  moveStep: {
    id: "move-step",
    alt: "A chef smiling on his first day at work",
    src: "/images/landing/step-move.webp",
  },
  cityLagos: {
    id: "city-lagos",
    alt: "Lekki in Lagos from above",
    src: "/images/landing/city-lagos.webp",
  },
  cityAbuja: {
    id: "city-abuja",
    alt: "Homes across Abuja",
    src: "/images/landing/city-abuja.webp",
  },
  cityPortHarcourt: {
    id: "city-port-harcourt",
    alt: "A woman smiling in Port Harcourt",
    src: "/images/landing/city-port-harcourt.webp",
  },
  cityKano: {
    id: "city-kano",
    alt: "Leather workers in Kano",
    src: "/images/landing/city-kano.webp",
  },
  story: {
    id: "story",
    alt: "A cafe worker smiling at the counter",
    src: "/images/landing/story.webp",
  },
  skyline: {
    id: "skyline",
    alt: "The Lagos skyline from Yaba",
    src: "/images/landing/skyline.webp",
  },
} satisfies Record<string, LandingImage>;
