import type { ApplicationOutput } from "./application-serializer.types.js";
import { buildApplicationOutput, type ApplicationWithRelations } from "./application-summary.js";

/** Serializes an application for the seeker, omitting employer private notes. */
export function serializeApplicationForSeeker(
  application: ApplicationWithRelations,
): ApplicationOutput {
  return buildApplicationOutput(application, false);
}

/** Serializes an application for the employer, including private notes. */
export function serializeApplicationForEmployer(
  application: ApplicationWithRelations,
): ApplicationOutput {
  return buildApplicationOutput(application, true);
}
