import { Router } from "express";

import { requireAuth } from "../../middleware/auth.js";
import { uploadSingleFile } from "../../middleware/multer.js";
import { validate } from "../../middleware/validate.js";
import {
  addSeekerDocument,
  getSeekerDocumentUrl,
  listSeekerDocuments,
  removeSeekerDocument,
} from "./documents.controller.js";
import { seekerDocumentMetaSchema, seekerDocumentParamSchema } from "./documents.schemas.js";

/** Seeker-owned CV and certificate documents. */
export const documentsRouter = Router();

documentsRouter.use(requireAuth);

documentsRouter.get("/", listSeekerDocuments);
documentsRouter.post("/", uploadSingleFile, validate(seekerDocumentMetaSchema), addSeekerDocument);
documentsRouter.get(
  "/:id/url",
  validate(seekerDocumentParamSchema, "params"),
  getSeekerDocumentUrl,
);
documentsRouter.delete("/:id", validate(seekerDocumentParamSchema, "params"), removeSeekerDocument);
