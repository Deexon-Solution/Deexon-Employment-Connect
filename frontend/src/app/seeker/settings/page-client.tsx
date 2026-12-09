"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Badge, Button, ButtonLink, Card, Field, Input, Modal, PageHeader } from "@/components/ui";
import { useAuth } from "@/services/auth";

type DataRequest = "download" | "delete";

export default function Settings() {
  const { user, setActiveRole, addRole } = useAuth();
  const router = useRouter();
  const [dataRequest, setDataRequest] = useState<DataRequest | null>(null);
  const [addingRole, setAddingRole] = useState(false);
  const isEmployer = Boolean(user?.roles.includes("employer"));

  function switchToEmployer() {
    setActiveRole("employer");
    router.push("/employer");
  }

  async function addEmployerProfile() {
    setAddingRole(true);
    try {
      await addRole("employer");
      router.push("/employer/setup");
    } finally {
      setAddingRole(false);
    }
  }

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow="ACCOUNT" title="SETTINGS" />
      <div className="grid max-w-3xl gap-5">
        <Card>
          <h2 className="font-display text-[28px] uppercase leading-none">Account</h2>
          <div className="mt-5 grid gap-4">
            <Field label="Email">
              <Input value={user?.email ?? ""} readOnly disabled />
            </Field>
            <ButtonLink href="/reset-password" variant="outline" className="justify-self-start">
              CHANGE PASSWORD
            </ButtonLink>
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-[28px] uppercase leading-none">Profiles</h2>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">Job seeker</p>
              <p className="text-sm text-secondary">Your current profile.</p>
            </div>
            <Badge>Current</Badge>
          </div>
          <div className="mt-5 border-t border-border pt-5">
            {isEmployer ? (
              <Button variant="outline" onClick={switchToEmployer}>
                SWITCH TO EMPLOYER
              </Button>
            ) : (
              <div className="grid gap-2">
                <Button
                  variant="outline"
                  loading={addingRole}
                  className="justify-self-start"
                  onClick={() => void addEmployerProfile()}
                >
                  ADD AN EMPLOYER PROFILE
                </Button>
                <p className="text-sm text-secondary">
                  Hire people with the same email. Your two profiles stay separate.
                </p>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-[28px] uppercase leading-none">Notifications</h2>
          <p className="mt-4 text-sm text-secondary">Choose which updates you receive.</p>
          <ButtonLink
            href="/seeker/settings/notifications"
            variant="ghost"
            className="mt-3 justify-self-start"
          >
            MANAGE NOTIFICATIONS →
          </ButtonLink>
        </Card>

        <Card>
          <h2 className="font-display text-[28px] uppercase leading-none">Your data</h2>
          <p className="mt-4 text-sm text-secondary">
            Download a copy of your data or ask us to delete your account.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setDataRequest("download")}>
              DOWNLOAD MY DATA
            </Button>
            <Button variant="danger" onClick={() => setDataRequest("delete")}>
              DELETE MY ACCOUNT
            </Button>
          </div>
        </Card>
      </div>

      <Modal
        open={dataRequest !== null}
        title={dataRequest === "delete" ? "DELETE ACCOUNT" : "DOWNLOAD DATA"}
        onClose={() => setDataRequest(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setDataRequest(null)}>
              CLOSE
            </Button>
            <ButtonLink href="/contact">CONTACT SUPPORT</ButtonLink>
          </>
        }
      >
        <p className="text-sm text-secondary">
          These requests are handled by support under the Nigeria Data Protection Act.
        </p>
        <p className="mt-3 text-sm">
          Contact support to{" "}
          {dataRequest === "delete" ? "delete your account" : "request a copy of your data"}.
        </p>
      </Modal>
    </div>
  );
}
