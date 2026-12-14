"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button, Modal } from "@/components/ui";
import { closeVacancy } from "@/services/employer/vacancies";
import { employerKeys } from "@/services/employer/query-keys";
import type { EmployerVacancy } from "@/types";

import { getVacancyTitle } from "./job-tabs";

type JobCloseDialogProps = {
  /** Selects the live job to close, or null when the dialog is hidden. */
  vacancy: EmployerVacancy | null;
  /** Hides the dialog without closing the job. */
  onClose: () => void;
  /** Reports a successful close so the parent can show feedback. */
  onClosed: () => void;
  /** Scopes cache updates to the signed-in employer account. */
  userId: string;
};

/** Asks before closing a live job through the employer service. */
export function JobCloseDialog({ vacancy, onClose, onClosed, userId }: JobCloseDialogProps) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: (vacancyId: string) => closeVacancy(vacancyId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: employerKeys.forUser(userId).vacancyLists,
      });
      onClosed();
      onClose();
    },
  });

  return (
    <Modal
      open={vacancy !== null}
      title="Close this job?"
      onClose={onClose}
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
            Keep it live
          </Button>
          <Button
            type="button"
            variant="danger-solid"
            loading={isPending}
            onClick={() => {
              if (vacancy) {
                mutate(vacancy.id);
              }
            }}
          >
            CLOSE JOB
          </Button>
        </>
      }
    >
      <p className="text-sm text-secondary">
        {vacancy
          ? `Closing "${getVacancyTitle(vacancy)}" removes it from search ` +
            "and stops new applications."
          : ""}
      </p>
    </Modal>
  );
}
