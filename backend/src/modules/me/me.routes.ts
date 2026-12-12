import { Router } from "express";

import { requireAuth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { getSession } from "../auth/auth.controller.js";
import { addRole, setActiveRole } from "../auth/auth-account.controller.js";
import { activeRoleSchema, addRoleSchema } from "../auth/auth.schemas.js";

/** Router for the signed-in user's session, active role and role membership. */
export const meRouter = Router();

meRouter.get("/", requireAuth, getSession);
meRouter.patch("/active-role", requireAuth, validate(activeRoleSchema), setActiveRole);
meRouter.post("/switch-role", requireAuth, validate(activeRoleSchema), setActiveRole);
meRouter.post("/roles", requireAuth, validate(addRoleSchema), addRole);
