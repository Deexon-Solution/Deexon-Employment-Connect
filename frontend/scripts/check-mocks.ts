import {
  applications,
  employers,
  notificationPreferences,
  notifications,
  vacancies,
} from "../src/mocks/seeker.ts";
import {
  applicationSchema,
  employerSchema,
  notificationPreferenceSchema,
  notificationSchema,
  vacancySchema,
} from "../src/schemas/data.ts";

type ParseResult =
  | { success: true }
  | { success: false; error: { issues: Array<{ path: readonly unknown[]; message: string }> } };

type Check = {
  name: string;
  records: readonly unknown[];
  parse: (record: unknown) => ParseResult;
};

const checks: Check[] = [
  { name: "employers", records: employers, parse: (record) => employerSchema.safeParse(record) },
  { name: "vacancies", records: vacancies, parse: (record) => vacancySchema.safeParse(record) },
  {
    name: "applications",
    records: applications,
    parse: (record) => applicationSchema.safeParse(record),
  },
  {
    name: "notifications",
    records: notifications,
    parse: (record) => notificationSchema.safeParse(record),
  },
  {
    name: "notificationPreferences",
    records: notificationPreferences,
    parse: (record) => notificationPreferenceSchema.safeParse(record),
  },
];

let failures = 0;

for (const check of checks) {
  check.records.forEach((record, index) => {
    const result = check.parse(record);
    if (result.success) return;
    failures += 1;
    console.error(`\n${check.name}[${index}] failed validation`);
    for (const issue of result.error.issues) {
      console.error(`  ${issue.path.map(String).join(".") || "(root)"}: ${issue.message}`);
    }
    console.error(`  record: ${JSON.stringify(record)}`);
  });
}

const total = checks.reduce((count, check) => count + check.records.length, 0);

if (failures) {
  console.error(`\n${failures} of ${total} mock record(s) failed validation.`);
  process.exit(1);
}

console.log(`Checked ${total} mock records. All passed.`);
