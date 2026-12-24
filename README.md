![Mylo Banner](./src/assets/BANNER_FULL.png)

A chore chart for the family tablet. Kids tick off chores, parents approve them, points become rewards. Each child's screen follows their age, or looks exactly the way you set it.

## Deploy with Portainer

1. **Stacks → Add stack → Repository**. Use this repository's URL and leave the compose path as `docker-compose.yml`.
2. Under **Environment variables** add:

   | Name | Value |
   | --- | --- |
   | `BETTER_AUTH_SECRET` | `openssl rand -hex 32` |
   | `POSTGRES_PASSWORD` | `openssl rand -hex 16` |
   | `BETTER_AUTH_URL` | The exact address you will open, like `http://192.168.1.20:3000` or `https://mylo.example.com` |

3. **Deploy the stack**. The first build takes a few minutes. The database is created and updated when the app starts.

`PORT`, `TZ`, email, social sign-in, `CONTACT_EMAIL` and `ALPHA_MODE` are optional, see [`.env.example`](./.env.example). Sign-in only works on the address in `BETTER_AUTH_URL`.

To update, choose **Pull and redeploy**. It builds the new code and updates the database, your data stays. Data lives in two volumes, `mylo_pgdata` (database) and `mylo_uploads` (photos that wait to be checked, encrypted with `BETTER_AUTH_SECRET`).

Every deploy first copies the database to the `mylo_backups` volume and keeps the newest 30 copies. If the copy fails, the new version does not start; the log of `mylo-backup-1` says why. These copies are on the same disk and are not encrypted, so also copy them to another machine now and then, and turn on disk encryption where you keep them. Photos are not in them, because each one is deleted once a parent has checked it. To put a copy back, stop `mylo-app-1`, then:

```bash
docker run --rm -v mylo_backups:/backups alpine ls /backups
docker run --rm --network mylo_default -v mylo_backups:/backups -e PGPASSWORD=<POSTGRES_PASSWORD> postgres:16-alpine \
  pg_restore -h postgres -U mylo -d mylo --clean --if-exists /backups/<file>
```

`src/app/terms` and `src/app/privacy` describe this app as it is. Read them before you let other families in, and set `CONTACT_EMAIL` so people can reach you.

Without Portainer: `cp .env.example .env`, fill it in, then `docker compose up -d --build`.

## Develop

```bash
cp .env.example .env     # fill in BETTER_AUTH_SECRET
bun install
bun run docker:up        # Postgres only. POSTGRES_PORT=5433 if 5432 is taken
bun run db:migrate
bun run dev
```

`bun run lint`, `bun run typecheck` and `bun test` check your work.
