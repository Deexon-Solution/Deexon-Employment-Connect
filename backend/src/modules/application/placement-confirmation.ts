/** The two confirmation times stored on a placement. */
type PlacementConfirmations = {
  employerConfirmedAt: Date | null;
  seekerConfirmedAt: Date | null;
};

/**
 * Builds the placement update for one side confirming. When the other side has already
 * confirmed, it also sets `confirmedAt`, which opens reviews for both sides.
 */
export function confirmationUpdate(
  side: "EMPLOYER" | "SEEKER",
  placement: PlacementConfirmations,
  now: Date = new Date(),
) {
  const isOtherSideConfirmed =
    side === "EMPLOYER"
      ? placement.seekerConfirmedAt !== null
      : placement.employerConfirmedAt !== null;
  const ownField = side === "EMPLOYER" ? { employerConfirmedAt: now } : { seekerConfirmedAt: now };
  if (!isOtherSideConfirmed) {
    return ownField;
  }
  return { ...ownField, confirmedAt: now };
}
