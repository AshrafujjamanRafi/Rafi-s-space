# Rafi’s Space
Your Life. Your Progress. Your Space.

Private React 19 and TypeScript application. Use a fresh Supabase project. This package contains no personal data or passwords.

## Connect

1. In Supabase Authentication disable public signups and anonymous sign-ins. Create one confirmed email/password user manually. Copy its user UUID. Do not send anyone your password.
2. In setup.sql replace REPLACE_WITH_RAFI_UUID with that UUID. Run the full script once in Supabase SQL Editor as project administrator. It creates the tables, owner policies, four categories and private rafi bucket. Verify the UUID before running. This is an initial migration, not a reset script.
3. Copy .env.example to .env.local. Set VITE_SUPABASE_URL to your project URL, VITE_SUPABASE_ANON_KEY to the publishable or legacy anon key and VITE_RAFI_EMAIL to the confirmed user's email. The login screen displays Rafi. All VITE variables are browser-visible. Use an alias email if preferred. Never put a service role key, secret key or password here.
4. For movie poster lookup provide a TMDB v3 API key as VITE_TMDB_KEY only if you accept its visibility in the client. Otherwise use manual uploads. Online searches send the title to TMDB or Open Library and selected online covers are external URLs. Manual uploads use private storage.
5. With Node 24 and npm run npm ci, npm test, npm run dev. Open the URL printed by Vite. Restart after changing environment variables. Use npm run build for production.
6. Push the extracted project root to a private GitHub repository, excluding .env.local. In Vercel import the repository with the Vite preset, npm run build and dist. Enter the same environment variables in project settings and deploy. Set the Supabase Auth site URL to your deployed origin. Hash navigation needs no rewrite rule.

## Daily use

- Select a title to expand its details, edit or delete. Use the header for global search, language, theme and refresh. Refresh after changes on another device. Save drafts before leaving the site.
- Finance tracks one budget per month. Available = monthly income minus expenses and savings. Budget left = monthly budget minus expenses. A saving is money set aside. No automatic carry-over. Reassign expenses before deleting a category in use.
- Calendar weeks begin Saturday in Dhaka. Dates represent scheduled tasks, learned topics, completed media, journal entries, finance records and milestone deadlines. Use the date picker to change years.
- FDE supports one course. Enter its total once under Course. Each FDE record represents one lesson. Check it off when complete. For extra notes on a lesson edit its record.
- Goal progress defaults to equal weighting of milestones. A manual percentage overrides it until cleared. 100% means complete. Deleting a goal removes its milestones.
- Monthly Review combines monthly statistics with one written reflection per month. Journal supports multiple entries on the same day.
- Settings exports JSON records and finance CSV. Back up private storage files separately. No restore importer is included.

## Before relying on it
Verify with your own project that login and password change work, another account cannot read or write your records, a test expense survives a reload and remains visible on a second device, and an uploaded attachment opens while authenticated. Check both external cover providers. Delete test records afterwards. This app loads the personal archive in memory after login, so very large histories may slow refreshes.
