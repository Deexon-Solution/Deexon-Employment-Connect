import type { RequestHandler } from "express";
import multer from "multer";

import { ValidationError } from "../lib/errors.js";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
}).single("file");

/**
 * Parses a single multipart `file` field into memory, converting multer failures into 422 errors.
 * The real file type is verified later by the storage layer, not by the client-supplied name.
 */
export const uploadSingleFile: RequestHandler = (req, res, next) => {
  upload(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      next(new ValidationError("File too large.", { file: ["Choose a file up to 5 MB."] }));
      return;
    }
    next(
      new ValidationError("The upload could not be read.", {
        file: ["Upload a single PDF, JPG or PNG file up to 5 MB."],
      }),
    );
  });
};
