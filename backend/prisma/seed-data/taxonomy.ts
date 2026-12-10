import { slugify } from "./helpers.js";

export const categories = [
  { id: "cat-technology", name: "Technology" },
  { id: "cat-operations", name: "Operations" },
];

export const skillNames = [
  "React",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Python",
  "SQL",
  "Excel",
  "Figma",
  "Customer service",
  "Sales",
  "Marketing",
  "Project management",
  "Bookkeeping",
  "Driving",
  "Tailoring",
  "Carpentry",
  "Welding",
  "Catering",
  "Nursing",
  "Teaching",
  "Security",
  "Cleaning",
  "Photography",
  "Video editing",
  "Data analysis",
  "Communication",
  "Leadership",
  "Research",
  "Writing",
  "Social media",
  "POS operations",
  "Inventory",
  "Logistics",
  "Electrical",
  "Plumbing",
  "Agriculture",
  "Hairdressing",
  "Makeup",
  "Fashion design",
  "Mechanical repair",
];

export const skills = skillNames.map((name) => ({ id: `skill-${slugify(name)}`, name }));

export const skillIdByName = new Map(skills.map((skill) => [skill.name, skill.id]));
