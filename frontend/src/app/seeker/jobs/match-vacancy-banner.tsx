import { ButtonLink, Checkbox, Note } from "@/components/ui";

export function MatchVacancyNote({
  showAll,
  needsAccommodation,
}: {
  showAll: boolean;
  needsAccommodation: boolean;
}) {
  if (!showAll && needsAccommodation) {
    return (
      <Note>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0">
            <strong>Showing matches with accommodation,</strong> because your profile says you need
            a place to stay.
          </p>
          <ButtonLink href="/seeker/profile" variant="ghost">
            CHANGE IN PROFILE
          </ButtonLink>
        </div>
      </Note>
    );
  }

  const message = showAll
    ? "Including vacancies without accommodation"
    : "All open vacancies are included";

  return <Note>{message}</Note>;
}

export function ShowAllVacanciesCheckbox({
  showAll,
  onChange,
}: {
  showAll: boolean;
  onChange: (showAll: boolean) => void;
}) {
  return (
    <Checkbox
      label="Show all vacancies"
      checked={showAll}
      onChange={(event) => onChange(event.target.checked)}
    />
  );
}
