import Link from "next/link";

import { Button, Modal } from "@/components/ui";

export function ApplyDialog({
  open,
  vacancyTitle,
  employerName,
  profileName,
  cvName,
  message,
  onClose,
  onSubmit,
}: {
  open: boolean;
  vacancyTitle: string;
  employerName?: string;
  profileName?: string;
  cvName: string;
  message: string;
  onClose: () => void;
  onSubmit: () => void;
}) {
  return (
    <Modal open={open} title="Confirm your application" onClose={onClose}>
      <p className="text-secondary">
        This sends your current profile and CV to {employerName} for {vacancyTitle}.
      </p>
      <div className="mt-4 rounded-lg bg-surface-sunken p-4 text-sm">
        <p>
          <strong>Profile:</strong> {profileName}
        </p>
        <p className="mt-1">
          <strong>CV:</strong> {cvName}
        </p>
      </div>
      <Button className="mt-5 w-full" onClick={onSubmit}>
        Send application
      </Button>
      {message && (
        <div className="mt-3 rounded-lg border border-danger p-3" role="alert">
          <p className="text-sm text-danger">{message}</p>
          <Link
            href="/seeker/profile"
            className="mt-2 inline-block text-sm font-semibold text-accent-text underline"
          >
            Go to your profile
          </Link>
        </div>
      )}
    </Modal>
  );
}
