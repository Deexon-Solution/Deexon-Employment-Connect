/** One known notification preference and its default, server-owned state. */
export type PreferenceDefault = {
  event: string;
  label: string;
  enabled: boolean;
  locked: boolean;
  explanation: string;
};

/** The only preference events the API accepts; locked rows cannot be disabled. */
export const PREFERENCE_DEFAULTS: PreferenceDefault[] = [
  {
    event: "email_verification",
    label: "Email verification",
    enabled: true,
    locked: true,
    explanation: "Required for account security.",
  },
  {
    event: "password_reset",
    label: "Password reset",
    enabled: true,
    locked: true,
    explanation: "Required for account security.",
  },
  {
    event: "security_alerts",
    label: "Security alerts",
    enabled: true,
    locked: true,
    explanation: "Required for account security.",
  },
  {
    event: "offers",
    label: "Offers",
    enabled: true,
    locked: true,
    explanation: "Offer notifications cannot be disabled.",
  },
  {
    event: "application_updates",
    label: "Application updates",
    enabled: true,
    locked: false,
    explanation: "Get told when an employer moves your application.",
  },
  {
    event: "saved_searches",
    label: "Saved search updates",
    enabled: false,
    locked: false,
    explanation: "Occasional updates when new jobs match your saved searches.",
  },
];
