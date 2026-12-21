type WorkerStory = {
  quote: string;
  name: string;
  role: string;
};

type LandingContent = {
  hero: string;
  about: string[];
  steps: Array<{ title: string; description: string }>;
  safety: string;
  callToAction: [string, string];
  story: WorkerStory | null;
};

export const landingContent: LandingContent = {
  hero: "Jobs from verified employers, with the room, the cost and the distance shown before you apply.",
  about: [
    "Many good jobs are in a city you do not live in yet. DX Connect lists work from verified employers and shows the accommodation that comes with it: the room, who you share with, what it costs and how far it is from work.",
    "It is built by Deexon Solutions in Nigeria, and it is free for job seekers.",
  ],
  steps: [
    {
      title: "Create a profile",
      description: "Add your skills and CV, and say if you need a place to stay.",
    },
    {
      title: "Compare the offer",
      description: "Pay, room, sharing, cost and distance on every listing.",
    },
    {
      title: "Apply and move",
      description: "Track every stage from shortlist to offer to your start date.",
    },
  ],
  safety:
    "No real employer asks you to pay to apply, to train or to get a room. Every employer here is checked by our team, and you can report any listing in one tap.",
  callToAction: ["Free for job seekers.", "Employers are verified before they post."],
  story: null,
};
