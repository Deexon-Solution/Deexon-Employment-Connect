import { PageHeader, Tabs } from "@/components/ui";

export type JobTab = "matches" | "all" | "saved";

const TABS = [
  { id: "matches", label: "MATCHES" },
  { id: "all", label: "ALL JOBS" },
  { id: "saved", label: "SAVED" },
];

export function JobsHeader({
  tabsId,
  tab,
  onTabChange,
}: {
  tabsId: string;
  tab: JobTab;
  onTabChange: (tab: string) => void;
}) {
  return (
    <PageHeader
      eyebrow="JOBS ACROSS NIGERIA"
      title="FIND JOBS"
      actions={
        <Tabs id={tabsId} tabs={TABS} active={tab} onChange={onTabChange} label="Job lists" />
      }
    />
  );
}
