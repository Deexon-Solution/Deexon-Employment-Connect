import { getMockSession } from "@/services/mock-session";
import { store } from "@/services/seeker/helpers";
import type { Application, EmployerPlacement, Placement, PlacementConfirmations } from "@/types";
import { applicantSnapshot } from "./store";

type PlacedApplication = EmployerPlacement["application"];

export function hasPlacement(application: Application): application is PlacedApplication {
  return application.status === "PLACEMENT" && !!application.placement;
}

export function confirmationsFor(placement: Placement): PlacementConfirmations {
  const times = store.placementConfirmations.get(placement.id);
  if (times) {
    return { employer: !!times.employer, seeker: !!times.seeker };
  }
  // A later seeker confirmation must not imply that the employer has confirmed too.
  return { employer: false, seeker: placement.confirmed };
}

function trackPlacement(
  application: Application,
  id: string,
  seekerConfirmedAt?: string,
): Placement {
  const confirmations: Partial<Record<keyof PlacementConfirmations, string>> = {};
  if (seekerConfirmedAt) {
    confirmations.seeker = seekerConfirmedAt;
  }
  store.placementConfirmations.set(id, confirmations);

  function confirmAsSeeker(time: string) {
    const session = getMockSession();
    if (session?.activeRole === "seeker" && session.userId === application.seekerId) {
      confirmations.seeker ??= time;
    } else {
      throw new Error("Sign in as the applicant to confirm this placement.");
    }
  }

  // Older seeker mocks assign these two fields; for new offers they record only the seeker's side.
  return {
    id,
    get confirmed() {
      return !!(confirmations.employer && confirmations.seeker);
    },
    set confirmed(value: boolean) {
      if (value) {
        confirmAsSeeker(new Date().toISOString());
      }
    },
    get confirmedAt() {
      const { employer, seeker } = confirmations;
      if (!employer || !seeker) {
        return undefined;
      }
      return employer > seeker ? employer : seeker;
    },
    set confirmedAt(value: string | undefined) {
      if (value) {
        confirmAsSeeker(value);
      }
    },
  };
}

export function preparePlacement(application: Application) {
  let placement = application.placement;
  // Register only offers made through the employer flow, leaving legacy seeker fixtures alone.
  Object.defineProperty(application, "placement", {
    configurable: true,
    enumerable: true,
    get: () => placement,
    set: (accepted: Placement | undefined) => {
      placement = accepted ? trackPlacement(application, accepted.id) : undefined;
    },
  });
}

export function recordEmployerConfirmation(application: PlacedApplication): boolean {
  const placement = application.placement;
  if (confirmationsFor(placement).employer) {
    return false;
  }

  if (!store.placementConfirmations.has(placement.id)) {
    const seekerConfirmedAt = placement.confirmed
      ? (placement.confirmedAt ?? new Date().toISOString())
      : undefined;
    application.placement = trackPlacement(application, placement.id, seekerConfirmedAt);
  }
  const times = store.placementConfirmations.get(placement.id);
  if (!times) {
    throw new Error("Placement confirmations are unavailable.");
  }
  times.employer = new Date().toISOString();
  return true;
}

export function placementSnapshot(application: PlacedApplication): EmployerPlacement {
  return {
    ...applicantSnapshot(application),
    confirmations: confirmationsFor(application.placement),
  };
}
