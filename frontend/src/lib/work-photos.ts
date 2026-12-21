/** A work photo shipped with the site, and what it shows for screen readers. */
export type WorkPhoto = { src: string; alt: string };

/** Photos grouped by the kind of work they show. */
const PHOTO_SETS: Record<string, WorkPhoto[]> = {
  technology: [
    { src: "/images/work/technology-1.webp", alt: "A woman working on a laptop in a server room" },
    { src: "/images/work/technology-2.webp", alt: "Code on a laptop screen" },
  ],
  healthcare: [{ src: "/images/work/healthcare.webp", alt: "A nurse reading a tablet" }],
  hospitality: [
    { src: "/images/work/hospitality-1.webp", alt: "Restaurant staff at the serving counter" },
    { src: "/images/work/hospitality-2.webp", alt: "A chef standing by a buffet" },
  ],
  logistics: [
    { src: "/images/work/logistics.webp", alt: "A forklift moving goods in a warehouse" },
  ],
  retail: [
    { src: "/images/work/retail-1.webp", alt: "A cashier at a cafe counter" },
    { src: "/images/work/retail-2.webp", alt: "A cafe with a service counter" },
  ],
  trades: [
    { src: "/images/work/trades-1.webp", alt: "A smith shaping metal in a workshop" },
    { src: "/images/work/trades-2.webp", alt: "Leather workers at a sewing machine" },
  ],
  general: [
    { src: "/images/work/general-1.webp", alt: "Two colleagues looking at a laptop together" },
    { src: "/images/work/general-2.webp", alt: "A man on a phone call outside an office" },
    { src: "/images/work/general-3.webp", alt: "A city skyline in Lagos" },
    { src: "/images/work/general-4.webp", alt: "A woman smiling outdoors" },
  ],
};

/** Words in a job's title or category that point to each photo set, checked in order. */
const KEYWORDS: Array<[string, RegExp]> = [
  ["healthcare", /care|nurs|health|clinic|hospital|medic|pharm/i],
  ["general", /teach|tutor|school|lectur|instructor|nanny|trainee/i],
  ["hospitality", /kitchen|chef|cook|food|restaurant|hotel|waiter|catering|hospitality/i],
  ["technology", /develop|engineer|software|tech|data|it |design|analyst|programm/i],
  ["logistics", /warehouse|logistic|driver|delivery|dispatch|operations|store ?keeper|forklift/i],
  ["retail", /sales|retail|cashier|shop|customer|support|front desk|reception/i],
  ["trades", /artisan|tailor|weld|smith|carpent|mechanic|electric|plumb|craft|security|guard/i],
];

/** Turns any text into a stable small number, so the same job always gets the same photo. */
function hashText(text: string): number {
  let hash = 0;
  for (const character of text) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  return hash;
}

/**
 * Picks a fitting work photo for a job from its title and category, or a varied general photo
 * when nothing matches. The choice is stable for a given job.
 *
 * @example workPhotoFor({ id: "vac-1", title: "Care Assistant" }) // the healthcare photo
 */
export function workPhotoFor(job: { id: string; title: string; category?: string }): WorkPhoto {
  // The title says most about the work; the category is only a fallback ("Operations" is broad).
  const match =
    KEYWORDS.find(([, pattern]) => pattern.test(job.title)) ??
    KEYWORDS.find(([, pattern]) => pattern.test(job.category ?? ""));
  const photos = PHOTO_SETS[match ? match[0] : "general"];
  return photos[hashText(job.id) % photos.length];
}

/** Soft card backgrounds, so neighbouring cards differ; the last is a dark tone. */
export const CARD_TONES = [
  "bg-surface-raised",
  "bg-[#f6efe4]",
  "bg-[#eaeee6]",
  "bg-[#f1ece6]",
  "bg-[#ece9f1]",
] as const;

/** Picks a card tone for a job, stable for that job. */
export function cardToneFor(id: string): string {
  return CARD_TONES[hashText(id) % CARD_TONES.length];
}
