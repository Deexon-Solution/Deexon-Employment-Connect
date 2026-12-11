import { Router } from "express";

import { serveFile } from "./files.controller.js";

/** Public router for short-lived signed document links; the token itself is the credential. */
export const filesRouter = Router();

filesRouter.get("/:token", serveFile);
