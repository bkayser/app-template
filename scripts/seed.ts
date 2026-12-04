/**
 * Idempotent seed: makes sure the first admin exists, so someone can sign in and add the rest.
 * Usage: npm run db:seed   (reads .env.local; SEED_ADMIN_EMAIL and SEED_ADMIN_NAME)
 * Safe against production: it only inserts when the address is not already a member.
 */
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  if (!email) throw new Error("Set SEED_ADMIN_EMAIL (and optionally SEED_ADMIN_NAME) in .env.local");
  const name = process.env.SEED_ADMIN_NAME?.trim() || email.split("@")[0];

  const { db, schema } = await import("../src/db");
  const inserted = await db
    .insert(schema.members)
    .values({ name, email, role: "admin" })
    .onConflictDoNothing({ target: schema.members.email })
    .returning({ id: schema.members.id });
  console.log(inserted.length ? `Added admin ${email}` : `${email} is already a member; nothing changed`);
  await db.$client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
