import bcrypt from "bcryptjs";
import { GraphQLError } from "graphql";

const SALT_ROUNDS = 10;
const FREE_TRIES = 5;
const MAX_WAIT_MINUTES = 60;

// shortcut: kept in memory, so a restart forgets it and each server counts alone. Move it to a table to run more than one.
const tries = new Map<string, { wrong: number; waitUntil: number }>();

export async function hashPin(pin: string) {
  if (!/^\d{4,8}$/.test(pin)) throw new GraphQLError("A PIN is 4 to 8 digits");
  return bcrypt.hash(pin, SALT_ROUNDS);
}

/** Compares a PIN. After five wrong ones in a row, `ownerId` has to wait: 1 minute, then 2, 4, up to an hour. */
export async function checkPin(ownerId: string, pin: string, hash: string, now = Date.now()): Promise<boolean> {
  const { wrong, waitUntil } = tries.get(ownerId) ?? { wrong: 0, waitUntil: 0 };
  if (now < waitUntil) {
    const minutes = Math.ceil((waitUntil - now) / 60_000);
    throw new GraphQLError(`Too many wrong PINs. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}`);
  }
  // Counted before the slow compare, so many guesses sent at once do not all get through.
  const wait = wrong + 1 < FREE_TRIES ? 0 : Math.min(2 ** (wrong + 1 - FREE_TRIES), MAX_WAIT_MINUTES);
  tries.set(ownerId, { wrong: wrong + 1, waitUntil: now + wait * 60_000 });

  const right = await bcrypt.compare(pin, hash);
  if (right) tries.delete(ownerId);
  return right;
}
