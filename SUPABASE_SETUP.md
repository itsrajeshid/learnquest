# Supabase Setup for LearnQuest

Follow these steps once to enable player accounts (login/logout) and cloud saving for profiles, game time, skill progress, scores, and achievements.

## 1. Create the Database Tables

1. Open your project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to **SQL Editor** → **New query**.
3. Copy and paste the full contents of [`supabase/schema.sql`](supabase/schema.sql).
4. Click **Run**.

This creates 5 tables with Row Level Security (RLS) enabled:

| Table | What it stores |
| --- | --- |
| `profiles` | Player details (`display_name`, `avatar`, `grade`, `email`), XP, level, `placed` flag, `total_play_seconds`, `games_played`, `sudoku_solved`, daily streaks, and `last_played_at` |
| `skill_progress` | Adaptive level (1–5), recent results, win streak, and lifetime answered/correct counts for each of the 9 topics |
| `game_sessions` | Every Explorer Quest, Mission, and Sudoku completion with score, total questions, accuracy %, stars, XP earned, hints used, and `duration_seconds` (game time) |
| `player_achievements` | Unlocked badges (`achievement_key`, `title`, `description`, `icon`, `unlocked_at`) |
| `scientists_read` | Each scientist biography read by the player |

It also creates a `player_summary` view and an automatic trigger so new auth sign-ups get a starter row in `profiles`.

## 2. Configure Email Auth (Recommended for Kids)

1. Go to **Authentication** → **Providers** → **Email** and make sure **Email** is enabled.
2. *(Optional, great for instant kid sign-up)*: Under **Authentication** → **Providers** → **Email**, turn **Confirm email** off if you want newly created accounts to start playing immediately without checking an inbox. If you keep **Confirm email** on, LearnQuest will prompt the player to confirm their email before logging in.

## 3. Connect LearnQuest to Supabase

1. In Supabase, go to **Project Settings** → **API** (or **API Keys**).
2. Copy your **Project URL** (e.g. `https://xyzcompany.supabase.co`) and your **anon / publishable** key.
   - **Never** use the `service_role` / secret key in the browser.
3. Choose either option:
   - **For everyone (GitHub Pages / shared site):** paste `url` and `anonKey` into [`supabase-config.js`](supabase-config.js) and commit/deploy.
   - **For a single device:** open LearnQuest → **Grown-ups** → paste the URL and Anon key and click **Save & Test Connection**.

## 4. Verify

1. Open `index.html` and click **Create Account**.
2. Pick a player name, buddy, grade, email, and password.
3. Play a mission or solve a Sudoku puzzle, then check the **Table Editor** in Supabase (`profiles`, `skill_progress`, `game_sessions`, `player_achievements`) to see the saved rows.
4. Click **Log Out** and log back in (or open on another device) — all progress, game time, scores, and achievements load from Supabase.
