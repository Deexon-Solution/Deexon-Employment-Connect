import { Router } from "express";

import { contactLimiter } from "../../middleware/rate-limit.js";
import { validate } from "../../middleware/validate.js";
import { sendContact } from "./contact.controller.js";
import { contactSchema } from "./contact.schemas.js";

/** Router for the public contact form. */
export const contactRouter = Router();

contactRouter.post("/contact", contactLimiter, validate(contactSchema), sendContact);
