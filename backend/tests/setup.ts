import { beforeEach } from "vitest";

import { clearDatabase } from "../prisma/clear.js";
import { prisma } from "../src/lib/prisma.js";
import { sendCsrfFromTestAgents } from "./csrf-agent.js";

sendCsrfFromTestAgents();

beforeEach(async () => {
  await clearDatabase(prisma);
});
