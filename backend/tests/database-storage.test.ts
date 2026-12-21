import { describe, expect, it } from "vitest";

import { DatabaseFileStorage } from "../src/lib/storage.js";

const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");

describe("database file storage", () => {
  const storage = new DatabaseFileStorage();

  it("saves, reads back and deletes a file", async () => {
    const { storageKey } = await storage.saveFile({
      filename: "cv.pdf",
      mimeType: "application/pdf",
      size: PDF.length,
      buffer: PDF,
    });

    const read = await storage.readFile(storageKey);
    expect(read.mimeType).toBe("application/pdf");
    expect(Buffer.compare(read.buffer, PDF)).toBe(0);

    await storage.deleteFile(storageKey);
    await expect(storage.readFile(storageKey)).rejects.toThrow("Stored file not found.");
  });

  it("refuses a file whose contents are not really a PDF or image", async () => {
    const fake = Buffer.from("not a pdf");
    await expect(
      storage.saveFile({ filename: "cv.pdf", mimeType: "application/pdf", size: 9, buffer: fake }),
    ).rejects.toThrow("Unsupported file type.");
  });
});
