/** Provides industry choices used in verification, including the existing demo industries. */
export const INDUSTRIES = [
  "Agriculture and food production",
  "Construction and trades",
  "Education and training",
  "Healthcare and care homes",
  "Hospitality and tourism",
  "Logistics and transport",
  "Manufacturing",
  "Retail and wholesale",
  "Technology and services",
  "Other",
];

/** Provides all Nigerian states and the Federal Capital Territory as business locations. */
export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Federal Capital Territory",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

/** Preserves a saved choice even if it is not in the current employer options. */
export function includeSavedOption(options: string[], savedOption: string) {
  return savedOption && !options.includes(savedOption) ? [savedOption, ...options] : options;
}
