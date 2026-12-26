# Accounts

Learners can sign in to have their scores on every device and to see their study sessions. It is
optional, and off until you connect a free [Supabase](https://supabase.com) project. Without one, the
site shows no trace of it.

## Switch it on

About half an hour. Google and Facebook are independent: the site offers only the ones you have
switched on in Supabase, so you can start with one.

### 1. Create the Supabase project

1. [Create a project](https://supabase.com/dashboard/new) on the Free plan, in a region near your
   learners.
2. Open **SQL Editor**, paste all of
   [`20261226210000_accounts.sql`](../supabase/migrations/20261226210000_accounts.sql) and run it once.
3. Open **Authentication > URL Configuration**. Set **Site URL** to
   `https://o88p9a.github.io/AI-learning/`, and add the same address under **Redirect URLs**.
4. Open **Authentication > Sign In / Providers** and switch **Email** off, because the site does not
   use it.

### 2. Google

1. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), create a project and
   fill in **Branding**. The privacy policy is `https://o88p9a.github.io/AI-learning/privacy.html`.
2. Under **Audience**, choose **External** and publish the app.
3. Under **Clients**, create a **Web application**. The JavaScript origin is
   `https://o88p9a.github.io`. The redirect URI is the callback URL that Supabase shows under
   **Sign In / Providers > Google**, `https://<project>.supabase.co/auth/v1/callback`.
4. Copy the client ID and secret into that same Supabase page and switch Google on.

Learners see `<project>.supabase.co` on Google's page, because the Free plan has no custom domain.

### 3. Facebook

1. In [Meta for Developers](https://developers.facebook.com/apps/), create an app with the use case
   **Authentication and Account Creation**, and make sure both `public_profile` and `email` are added.
2. In the Facebook Login settings, add the callback URL from Supabase under
   **Valid OAuth Redirect URIs**.
3. Under **Settings > Basic**, add an icon, the privacy policy address above, and
   `https://o88p9a.github.io/AI-learning/privacy.html#delete` for data deletion.
4. Copy the App ID and App Secret into Supabase under **Sign In / Providers > Facebook** and switch it
   on. Some people have no email address on Facebook, so allow users without an email there.
5. Publish the app. Until it is live, only people with a role in it can sign in. Facebook may review
   it first, which [usually takes one to five working days](https://supabase.com/docs/guides/auth/social-sign-in/auth-facebook).

### 4. GitHub, optional

Create an [OAuth app](https://github.com/settings/applications/new) with the callback URL from
Supabase, and copy its ID and secret into **Sign In / Providers > GitHub**. There is no review.

### 5. Connect the site

1. In the Supabase dashboard, open **Connect** and copy the project URL and the publishable key
   (`sb_publishable_…`). Both are public. Never use the secret key here.
2. In this repository, open **Settings > Secrets and variables > Actions > Variables** and add
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. In **Actions > Deploy to GitHub Pages**, choose **Run workflow**. "Sign in" then appears at the top
   of the site.

To switch accounts off again, delete the two variables and deploy.

## Keep in mind

- **A free project pauses** after about a week with too little activity. Supabase sends an email about
  a week before, and keeps the data. You resume it in the dashboard. In the meantime the site works, new scores
  wait in the learner's browser, and they are sent once the project is back
  ([Supabase](https://supabase.com/kb/faqs/platform/free-project-pausing)).
- **You are responsible for the learners' data.** Read `public/privacy.html` before you switch
  accounts on, and change it if anything there is not true for you.

## How it works

| | Without an account | With an account |
| --- | --- | --- |
| Progress and scores | `localStorage` | `localStorage`, kept the same as the account |
| Study sessions | Not recorded | Start, end, active time, and the lessons and pages opened |
| Requests to Supabase | None, until the sign-in page is opened | On each visit and after changes |

- **The browser comes first.** Every change is written to `localStorage` and sent 1.5 seconds later. If that
  fails, it is tried again every minute, when the network is back, and on the next visit.
- **Nothing is overwritten.** Sections and attempts are separate rows that are only ever added, so two
  devices cannot undo each other's work.
- **Signing in** moves the progress of that browser into the account. **Signing out** removes the
  learner's copy from the browser, unless something could not be sent yet.
- **A study session** ends after a break of 30 minutes. Time counts while the page is on screen and was
  used in the last three minutes.
- **Protection** comes from the row level security in the migration: learners read and add only rows
  with their own id, and visitors who are not signed in reach nothing. The publishable key is in
  the site's code for anyone to see.
- **Shared origin.** All project sites under `o88p9a.github.io` can read each other's storage, including
  the sign-in. Host only sites you trust there.

## Change the database

Add a new file to `supabase/migrations/` and run it in the SQL Editor. New tables need a `grant` and row
level security, or the site cannot use them or everyone can. `src/account/schema.test.ts` runs all
migrations in a small Postgres and checks who can reach what.

To try the whole thing locally, run `npx supabase init` and `npx supabase start` in a copy of the
repository (needs Docker), and put the two values it prints in `.env.local`.
