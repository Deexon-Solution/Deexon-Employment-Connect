import { randomBytes } from "node:crypto";
import { mkdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { NotFoundError, ValidationError } from "./errors.js";

const UPLOAD_DIR = join(process.cwd(), "uploads");
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set(["application/pdf", "image/jpeg", "image/png"]);

/** Sniffs a file's real MIME type from its magic bytes, returning null when unrecognised. */
function mimeFromBuffer(buffer: Buffer): string | null {
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46
  ) {
    return "application/pdf";
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }
  return null;
}

export interface FileStorage {
  /** Persist an uploaded file and return its storage key. */
  saveFile(input: {
    filename: string;
    mimeType: string;
    size: number;
    buffer: Buffer;
  }): Promise<{ storageKey: string }>;
  /** Read a stored file back. */
  readFile(storageKey: string): Promise<{ buffer: Buffer; mimeType: string }>;
  /** Delete a stored file. */
  deleteFile(storageKey: string): Promise<void>;
}

export class LocalFileStorage implements FileStorage {
  constructor(private readonly dir: string = UPLOAD_DIR) {}

  /** Validates and persists an uploaded file, returning its storage key. */
  async saveFile(input: { filename: string; mimeType: string; size: number; buffer: Buffer }) {
    const { filename, mimeType, size, buffer } = input;

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      throw new ValidationError("Unsupported file type.", {
        file: ["Only PDF, JPG and PNG files are accepted."],
      });
    }

    if (size > MAX_SIZE_BYTES) {
      throw new ValidationError("File too large.", { file: ["Choose a file up to 5 MB."] });
    }

    const realType = mimeFromBuffer(buffer);
    if (!realType || !ALLOWED_MIME_TYPES.has(realType)) {
      throw new ValidationError("Unsupported file type.", {
        file: ["The file type could not be verified."],
      });
    }

    await mkdir(this.dir, { recursive: true });
    const storageKey = `${randomBytes(8).toString("hex")}-${encodeURIComponent(filename)}`;
    await writeFile(join(this.dir, storageKey), buffer);
    return { storageKey };
  }

  /** Reads a stored file and re-detects its MIME type from the bytes. */
  async readFile(storageKey: string) {
    const filePath = join(this.dir, storageKey);
    let buffer: Buffer;
    try {
      buffer = await readFileIfExists(filePath);
    } catch {
      throw new NotFoundError("Stored file not found.");
    }
    const mimeType = mimeFromBuffer(buffer) ?? "application/octet-stream";
    return { buffer, mimeType };
  }

  /** Removes a stored file, ignoring a file that is already absent. */
  async deleteFile(storageKey: string) {
    try {
      await unlink(join(this.dir, storageKey));
    } catch {
      // File already absent; deletion is idempotent.
    }
  }
}

async function readFileIfExists(filePath: string): Promise<Buffer> {
  await stat(filePath);
  return readFile(filePath);
}

const fileStorage = new LocalFileStorage();
export { fileStorage };
