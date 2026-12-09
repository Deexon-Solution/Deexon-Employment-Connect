export type ContactMessage = {
  name: string;
  email: string;
  topic: "job-seeker-help" | "employer-help" | "report" | "privacy-request" | "other";
  message: string;
};

export type ContactService = {
  sendContactMessage: (input: ContactMessage) => Promise<{ ok: boolean }>;
};
