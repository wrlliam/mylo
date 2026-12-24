// Production applies pending migrations before serving, so a deploy is just "start the container".
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production") return;
  const { sql } = await import("drizzle-orm");
  const { migrate } = await import("drizzle-orm/postgres-js/migrator");
  const { db } = await import("@/lib/db");

  // A database made with `drizzle-kit push` has the tables but no history, so the first migration would fail on it.
  // It already contains everything up to 0002, and the ones after it skip what exists.
  await db.execute(sql`
    DO $$ BEGIN
      IF to_regclass('public.child') IS NOT NULL AND to_regclass('drizzle.__drizzle_migrations') IS NULL THEN
        CREATE SCHEMA IF NOT EXISTS drizzle;
        CREATE TABLE drizzle.__drizzle_migrations (id serial PRIMARY KEY, hash text NOT NULL, created_at bigint);
        INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES ('pushed, 0002_glamorous_terror', 1772137854353);
      END IF;
    END $$
  `);
  await migrate(db, { migrationsFolder: "./migrations" });

  const { tidyPhotos } = await import("@/lib/photos");
  const tidy = () => tidyPhotos().catch((error) => console.error("Could not tidy up photos", error));
  await tidy();
  setInterval(tidy, 60 * 60 * 1000).unref();
}
