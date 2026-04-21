#!/usr/bin/env node

import { randomBytes, scryptSync } from "crypto";

const HASH_KEY_LENGTH = 64;

function createPasswordHash(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, HASH_KEY_LENGTH).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

const password = process.argv[2];

if (!password) {
  console.error("Usage: node scripts/generate-password-hash.mjs <password>");
  process.exit(1);
}

console.log(createPasswordHash(password));
