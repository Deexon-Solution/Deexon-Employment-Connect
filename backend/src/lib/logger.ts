import { pino } from "pino";

import { env } from "../config/env.js";

/** Shared structured logger that redacts credentials and tokens. */
export const logger = pino({
  level: env.NODE_ENV === "test" ? "silent" : env.NODE_ENV === "production" ? "info" : "debug",
  base: undefined,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
      "password",
      "token",
      "*.password",
      "*.token",
    ],
    censor: "[redacted]",
  },
});
