"use client";

import { useState } from "react";

import { Button, ButtonLink, Card, Modal } from "@/components/ui";

type DataRequest = "download" | "delete";

/** Explains how to request a copy of employer data or ask for account deletion. */
export function SettingsData() {
  const [dataRequest, setDataRequest] = useState<DataRequest | null>(null);

  return (
    <Card>
      <h2 className="font-display text-[28px] uppercase leading-none">Your data</h2>
      <p className="mt-4 text-sm text-secondary">
        Download a copy of your hiring records or ask us to delete your account.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => setDataRequest("download")}>
          DOWNLOAD MY DATA
        </Button>
        <Button variant="danger" onClick={() => setDataRequest("delete")}>
          DELETE MY ACCOUNT
        </Button>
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
    </Card>
  );
}
