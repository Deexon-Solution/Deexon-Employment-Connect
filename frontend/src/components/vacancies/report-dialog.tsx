import { Button, Field, Modal, Select, Textarea } from "@/components/ui";

export function ReportDialog({
  open,
  reason,
  details,
  error,
  onClose,
  onReasonChange,
  onDetailsChange,
  onSubmit,
}: {
  open: boolean;
  reason: string;
  details: string;
  error: string;
  onClose: () => void;
  onReasonChange: (value: string) => void;
  onDetailsChange: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <Modal open={open} title="Report this listing" onClose={onClose}>
      <Field label="Reason">
        <Select value={reason} onChange={(event) => onReasonChange(event.target.value)}>
          <option value="">Choose a reason</option>
          <option value="Suspicious request for money">Suspicious request for money</option>
          <option value="Misleading vacancy details">Misleading vacancy details</option>
          <option value="Unsafe accommodation terms">Unsafe accommodation terms</option>
          <option value="Other">Other</option>
        </Select>
      </Field>
      <Textarea
        className="mt-3"
        aria-label="Optional report details"
        placeholder="Optional details"
        value={details}
        onChange={(event) => onDetailsChange(event.target.value)}
      />
      <Button className="mt-5 w-full" onClick={onSubmit} disabled={!reason}>
        Submit report
      </Button>
      {error && (
        <p className="mt-3 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </Modal>
  );
}
