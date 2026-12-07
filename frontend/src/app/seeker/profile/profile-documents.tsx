import { Button, Card, EmptyState } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import type { Document } from "@/types";

export function ProfileDocuments({
  documents,
  uploading,
  uploadError,
  retryFiles,
  onUpload,
  setUploadError,
}: {
  documents: Document[];
  uploading: boolean;
  uploadError: string;
  retryFiles: Record<string, File>;
  onUpload: (file: File, retryOf?: string) => void;
  setUploadError: (message: string) => void;
}) {
  return (
    <Card className="lg:col-span-2">
      <details open>
        <summary className="cursor-pointer text-lg font-semibold">Documents</summary>
        <p className="mt-3 text-secondary">
          Upload a CV or certificate as PDF, DOC, or DOCX under 5 MB.
        </p>
        <label
          className={cn(
            "mt-4 inline-flex cursor-pointer rounded-lg border border-border px-4 py-3",
            "text-sm font-semibold",
          )}
        >
          <span>{uploading ? "Uploading..." : "Upload document"}</span>
          <input
            className="sr-only"
            type="file"
            accept=".pdf,.doc,.docx"
            disabled={uploading}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                onUpload(file);
              }
            }}
          />
        </label>
        {uploadError && (
          <p className="mt-3 text-sm text-danger" role="alert">
            {uploadError}
          </p>
        )}
        <div className="mt-4 grid gap-3">
          {documents.length ? (
            documents.map((document) => (
              <div
                key={document.id}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-3 rounded-lg",
                  "border border-border p-3",
                )}
              >
                <span>
                  {document.name}{" "}
                  <span className="text-sm text-muted">({Math.ceil(document.size / 1024)} KB)</span>
                </span>
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      document.status === "FAILED" ? "text-danger" : "text-success",
                    )}
                  >
                    {document.status}
                  </span>
                  {document.status === "FAILED" && (
                    <Button
                      variant="outline"
                      disabled={uploading}
                      onClick={() => {
                        const file = retryFiles[document.id];
                        if (file) {
                          void onUpload(file, document.id);
                        } else {
                          setUploadError("Choose the file again to retry.");
                        }
                      }}
                    >
                      Retry
                    </Button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <EmptyState title="No documents uploaded" />
          )}
        </div>
      </details>
    </Card>
  );
}
