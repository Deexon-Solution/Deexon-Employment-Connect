import { pageMetadata } from "@/lib/metadata";
import { PublicShell } from "@/components/shells";

export const metadata = pageMetadata(
  "Terms of use",
  "The terms for using DX Connect to connect job seekers and employers. DX Connect does not handle " +
    "payments or wages.",
  true,
);

export default function Terms() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="label-caps text-warning">Draft pending legal review</p>
        <h1 className="mt-3 text-4xl">Terms of use</h1>
        <p className="mt-5 text-secondary">
          DX Connect connects job seekers and employers. It does not process payments, wages,
          payouts, or referral rewards.
        </p>
      </div>
    </PublicShell>
  );
}
