import { hash, verify } from "@node-rs/argon2";
import type { Algorithm, Options } from "@node-rs/argon2";

// @node-rs/argon2 declares Algorithm as an ambient const enum, which cannot be read
// through verbatimModuleSyntax. 2 is Algorithm.Argon2id in that package.
const ARGON2ID = 2 as Algorithm;

const ARGON2_OPTIONS: Options = {
  algorithm: ARGON2ID,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
};

/** Hashes a plaintext password with Argon2id for safe storage. */
export function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS);
}

/** Verifies a plaintext password against a stored Argon2id hash. */
export function verifyPassword(hashValue: string, password: string): Promise<boolean> {
  return verify(hashValue, password, ARGON2_OPTIONS);
}
