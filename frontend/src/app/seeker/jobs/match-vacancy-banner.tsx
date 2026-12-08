import { Checkbox, Note } from "@/components/ui";

export function MatchVacancyNote({
  showAll,
  needsAccommodation,
}: {
  showAll: boolean;
  needsAccommodation: boolean;
}) {
  const message = showAll
    ? "Including vacancies without accommodation"
    : needsAccommodation
      ? "Only vacancies with accommodation"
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
