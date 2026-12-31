# Deploy with Supabase (login and database) and Vercel (hosting)

This is the cloud version. Supabase handles **login** (passwords, email confirmation, password reset) and stores the **progress data**. Vercel serves the web pages. Your learners' browsers talk to Supabase directly, and Row Level Security in the database keeps each person's data private.

**Honest status:** this was tested against a simulated Supabase (`tests/mock-supabase.js`) that follows Supabase's documented endpoints. It has **not** been run against the real Supabase or Vercel, because those could not be reached while building it. Follow step 8 on your first deploy and expect to fix small things. Screen names in the Supabase and Vercel dashboards change over time, so look for the nearest match if a label differs.

## 1. Create the Supabase project
1. Sign up at supabase.com and create a new project. Choose the region closest to your learners and save the database password somewhere safe.
2. Wait for the project to finish setting up.

## 2. Create the tables
1. Open the **SQL Editor**, click **New query**, paste the whole of `supabase/schema.sql`, and click **Run**.
2. Open the **Table Editor**. You should see `training_progress` and `training_attempts`, each marked as having **RLS enabled**. If RLS is not enabled, stop and re-run the script.

If you ran an older version of `schema.sql` earlier, run the new one again. It is safe to repeat and it upgrades the tables for the timed speed-run stage.

## 3. Configure login
1. In **Authentication**, open the **Email** sign-in settings. Turn **Confirm email** on, and set the minimum password length to 8.
2. In **Authentication → URL Configuration**, set **Site URL** to your final website address (you get it in step 6; come back and update it). Add that address with `/*` on the end to **Redirect URLs**. For testing on your own computer, also add `http://localhost:3000/*`.
3. **Email sending:** Supabase's built-in email sender is meant for trying things out and is heavily rate-limited, so confirmation and reset emails may stop arriving once real people sign up. Before inviting users, connect your own email sending service in the project's SMTP settings (any transactional email provider works).

## 4. Copy your keys
In **Project Settings → API**, copy the **Project URL** and the **anon public** key. Put them in `public/assets/js/config.js`:

```js
window.APP_CONFIG = { supabaseUrl: 'https://YOUR-PROJECT.supabase.co', supabaseAnonKey: 'YOUR-ANON-KEY' };
```

The anon key is meant to be public: it can only do what the Row Level Security rules allow. **Never** put the `service_role` key anywhere in this project.

## 5. (Optional) Try it on your computer first
```
SUPABASE_URL=https://YOUR-PROJECT.supabase.co SUPABASE_ANON_KEY=YOUR-ANON-KEY CSP_CONNECT=https://YOUR-PROJECT.supabase.co npm start
```
Open http://localhost:3000, register, check your email, and complete a lesson.

## 6. Deploy on Vercel
1. Put the project in a GitHub repository and import it in Vercel.
2. Framework preset **Other**, output directory **public**, no build or install command (`vercel.json` already says this; if Vercel complains, set them in the project settings).
3. Add three **Environment Variables**: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (used by the daily keep-alive job), and `CRON_SECRET` (any long random text).
4. Deploy. Copy the website address and put it into Supabase's **Site URL** and **Redirect URLs** (step 3).
5. If you use a custom Supabase domain instead of `*.supabase.co`, edit `connect-src` in `vercel.json` to match.

Vercel's free Hobby plan is for **non-commercial, personal use** only. A free portfolio project fits; if you start charging or showing ads, you need a paid plan. Check Vercel's current terms.

## 7. Keep the free project awake
Free Supabase projects pause after a week of inactivity (your data is kept, but the site goes down until it is restored). `vercel.json` schedules `api/keepalive.js` once a day to make a tiny database call. Confirm the job appears in the Vercel project's **Cron Jobs** settings. I could not verify that this call counts as activity for Supabase, so also check your project's status after a quiet week.

## 8. First-deploy checklist
- [ ] Register with a real email and receive the confirmation email. Click it and land on the dashboard.
- [ ] Complete one lesson. In the Supabase **Table Editor**, open `training_progress` and `training_attempts` and check a row appeared.
- [ ] Log out and back in. The progress is still shown.
- [ ] Register a **second** account. It must show an empty dashboard (it must not see the first person's data).
- [ ] Use **Forgot your password?** and check the reset email arrives and the new password works.
- [ ] Try **Delete my account** on a test account and check its rows disappear (Table Editor, and **Authentication → Users**).
- [ ] Edit `public/privacy.html`: replace `[owner email address]` with a real contact address and adjust the wording for your situation.

## Troubleshooting
| Symptom | Likely cause |
|---|---|
| Page loads but nothing logs in; browser console mentions "Content Security Policy" | `connect-src` in `vercel.json` does not match your Supabase address |
| Confirmation link goes to the wrong page or says "redirect not allowed" | Site URL or Redirect URLs in Supabase do not match your website address |
| "Your result could not be saved" after a lesson | `schema.sql` not run, or the functions were not created; re-run it |
| Dashboard always empty after login | RLS policies missing, or you are testing with the wrong project keys |
| Confirmation or reset emails never arrive | Built-in email limit reached; set up your own SMTP (step 3.3) |
| Whole site down after a quiet week | Free project paused; restore it in the Supabase dashboard and check the keep-alive job |

## What stays where
- **Supabase:** accounts, passwords (hashed by Supabase), sign-in sessions, progress, attempts.
- **Vercel:** the web pages and the daily keep-alive function only.
- **Browser:** a sign-in token in local storage so people stay logged in. The site's security policy only allows its own scripts, which limits the risk of that token being stolen.
