# LearnQuest

LearnQuest is a kid-friendly web app (PWA) for learning math, reading, science, puzzles, and exploring collectible worlds while playing.

## Repository Structure

- `index.html`, `sw.js`, `manifest.json`, `icon.svg` — Static Progressive Web App frontend.
- `supabase/config.jsonc` — Supabase CLI local/remote configuration (Postgres 17).
- `supabase/migrations/` — Version-controlled SQL migrations (source of truth for the database schema).
- `supabase.sql` — Standalone SQL reference kept in sync with `supabase/migrations/`.
- `scripts/validate.mjs` — Zero-dependency validator for PWA files, JavaScript syntax, secret hygiene, and migration filenames.
- `.github/workflows/ci.yml` — Automated checks on every PR and push to `main` (app validation + local Postgres migration replay).
- `.github/workflows/supabase-migrations.yml` — Automatically pushes new SQL migrations to the production Supabase project when merged to `main`.

## Automated GitHub + Supabase Setup (One-Time)

To enable automatic database deployments from GitHub Actions, add these three repository secrets in **GitHub → Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Value |
| --- | --- |
| `SUPABASE_PROJECT_ID` | `svkergbiagsjlichweag` |
| `SUPABASE_DB_PASSWORD` | Your Supabase Postgres database password (from **Supabase Dashboard → Project Settings → Database**) |
| `SUPABASE_ACCESS_TOKEN` | A scoped Supabase Personal Access Token (from **Supabase Dashboard → Account → Access Tokens**) scoped to the `learnquest` project with read access to **Project Settings**, **API Keys**, **API Key Secrets**, **Database Pooling Config**, and **Projects** |

> [!NOTE]
> Both existing baseline migrations (`20261219064136_initial_schema` and `20261219064204_optimize_rls_and_indexes`) are already recorded in the production database's `supabase_migrations.schema_migrations` history, so future `supabase db push` runs will only apply newly added migrations.

## Day-to-Day Workflow

### Updating the Web App
1. Create a feature branch:
   ```bash
   git checkout -b feat/my-change
   ```
2. Edit `index.html` (and bump the cache version in `sw.js` if assets changed).
3. Validate locally:
   ```bash
   node scripts/validate.mjs
   ```
4. Commit, push, and open a Pull Request against `main`. GitHub Actions (`CI`) validates the PR automatically.

### Updating the Database Schema
1. Create a new migration file:
   ```bash
   npx supabase migration new describe_your_change
   ```
2. Write your SQL DDL in the generated `supabase/migrations/<timestamp>_describe_your_change.sql` file.
3. Test locally (requires Docker):
   ```bash
   npx supabase db start
   npx supabase db reset
   ```
4. Open a Pull Request against `main`. `CI` replays all migrations on a fresh Postgres 17 instance to verify them before merge.
5. Merge the PR into `main` — `Deploy Supabase Migrations` automatically pushes the new migration to Supabase. You can also preview pending migrations anytime via **Actions → Deploy Supabase Migrations → Run workflow (`dry_run: true`)**.
