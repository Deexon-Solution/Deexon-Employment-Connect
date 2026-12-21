import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";

import { env } from "./config/env.js";
import { loadSession } from "./middleware/auth.js";
import { csrfProtection } from "./middleware/csrf.js";
import { idempotency } from "./middleware/idempotency.js";
import { errorHandler } from "./middleware/error-handler.js";
import { noStore } from "./middleware/no-store.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { requestId } from "./middleware/request-id.js";
import { requestLogger } from "./middleware/request-logger.js";
import { devRouter } from "./modules/dev/dev.routes.js";
import { v1Router } from "./routes/v1/index.js";

/**
 * Builds the Express application. The dev moderation router is mounted only outside production so
 * tests and demo runs can simulate admin decisions while deployed builds cannot.
 */
export function createApp(options: { nodeEnv?: string } = {}) {
  const app = express();
  const nodeEnv = options.nodeEnv ?? env.NODE_ENV;

  app.disable("x-powered-by");
  app.set("trust proxy", env.TRUST_PROXY);
  app.use(helmet());
  app.use(cors({ origin: env.FRONTEND_ORIGIN, credentials: true }));
  app.use(noStore);
  app.use(requestId);
  app.use(requestLogger);
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(loadSession);
  app.use(csrfProtection);
  app.use(idempotency);

  app.use("/v1", v1Router);
  if (nodeEnv !== "production") {
    app.use("/v1/dev", devRouter);
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

/** The application instance mounted by the server and the test suite. */
export const app = createApp();
