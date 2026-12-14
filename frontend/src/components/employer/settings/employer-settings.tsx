"use client";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { useEmployerProfile } from "@/components/employer/use-employer-profile";
import { ErrorState } from "@/components/ui";
import { useAuth } from "@/services/auth";

import { SettingsAccount } from "./settings-account";
import { SettingsData } from "./settings-data";
import { SettingsNotifications } from "./settings-notifications";
import { SettingsProfiles } from "./settings-profiles";

/** Shows the employer account, profiles, notification and data settings. */
export function EmployerSettings() {
  const { user } = useAuth();
  const query = useEmployerProfile(user?.id);

  if (!user || query.isPending) {
    return <EmployerLoading label="Loading settings" />;
  }
  if (query.isError) {
    return (
      <ErrorState message="We couldn't load your settings." onRetry={() => void query.refetch()} />
    );
  }

  return (
    <div className="grid gap-7">
      <EmployerPageHeader eyebrow="ACCOUNT" title="SETTINGS" />
      <div className="grid max-w-3xl gap-5">
        <SettingsAccount email={user.email} />
        <SettingsProfiles businessName={query.data?.businessName} />
        <SettingsNotifications userId={user.id} hasProfile={Boolean(query.data)} />
        <SettingsData />
      </div>
    </div>
  );
}
