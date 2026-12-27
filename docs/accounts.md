# Accounts

Learners can sign in to have their scores on every device and to see their study sessions. It is
optional, and runs on a free [Supabase](https://supabase.com) project, which `src/account/config.ts`
names. Without a project, the site shows no trace of accounts.

## Set up a project

This is done for the live site. A fork needs its own project, or its learners end up in this one.

About ten minutes. Learners then sign in with an email address and a password.

1. [Create a Supabase project](https://supabase.com/dashboard/new) on the Free plan, in a region near
   your learners.
2. Open **SQL Editor**, paste all of
   [`20261226210000_accounts.sql`](../supabase/migrations/20261226210000_accounts.sql) and run it once.
3. Open **Authentication > Sign In / Providers > Email**. Leave the provider on, switch **Confirm
   email** off, and set the minimum password length to 8. Confirming needs a mail service.
4. Open **Connect** and copy the project URL and the publishable key (`sb_publishable_…`). Both are
   public. Never use the secret key here.
5. Put both in `src/account/config.ts` and merge it. "Sign in" appears at the top of the site.
6. Connect a mail service, as described next, so that learners can replace a forgotten password.

To switch accounts off, set `PROJECT` in that file to `null`.

## A forgotten password

Learners ask for a link on the sign-in page, and choose a new password on the page it opens. Supabase
sends the email, but its own mail service delivers only to members of your Supabase team, two messages an
hour. So the project needs a mail service, once:

1. Create a Gmail account just for the site. Learners see its address, and Supabase gets a password
   to it, so do not use your own.
2. In that account, turn on [2-Step Verification](https://myaccount.google.com/signinoptions/two-step-verification),
   then create an [app password](https://myaccount.google.com/apppasswords) and copy it.
3. In Supabase, open **Authentication > Emails > SMTP Settings**, switch custom SMTP on and fill in:

   | Field | Value |
   | --- | --- |
   | Sender email, and username | The new Gmail address |
   | Sender name | AI Learning |
   | Host | `smtp.gmail.com` |
   | Port | `465` |
   | Password | The app password, without spaces |

4. Under **Templates**, open the one for resetting a password. Set the subject to "Choose a new password for
   AI Learning", and replace the body with all of
   [`reset-password.html`](../supabase/templates/reset-password.html). **Do not skip this.** The standard
   email has a different link, which never asks for a new password.

Then try it with an account of your own. A fork changes the address in the template to its own site.

- Gmail stops at about [500 emails a day](https://support.google.com/mail/answer/22839), and Supabase at 30 an
  hour until you raise it under **Rate Limits**.
- Changing the password of the Gmail account ends its app passwords, and the emails stop until Supabase has a
  new one.
- With a domain of your own, a service such as Resend or Brevo is the better choice. Name it in
  `public/privacy.html` in place of Google.

With a mail service you can also switch **Confirm email** on. Set the **Site URL** and a **Redirect URL** first,
as described below. New learners then have to open a link in an email before they can sign in.

## Add Google, Facebook or GitHub

The site shows a button for each one you switch on in Supabase, so this needs no change to the code.

**Connect a mail service and switch on "Confirm email" first.** Supabase joins accounts that have the
same email address. Without confirmation, someone could sign up with another person's address and
later share the account that person opens with Google.

Then open **Authentication > URL Configuration**, set **Site URL** to
`https://o88p9a.github.io/AI-learning/`, and add the same address under **Redirect URLs**. The callback
URL that each provider asks for is on its page under **Sign In / Providers**:
`https://<project>.supabase.co/auth/v1/callback`.

### Google

1. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), create a project and
   fill in **Branding**. The privacy policy is `https://o88p9a.github.io/AI-learning/privacy.html`.
2. Under **Audience**, choose **External** and publish the app.
3. Under **Clients**, create a **Web application** with the JavaScript origin
   `https://o88p9a.github.io` and the callback URL as redirect URI.
4. Copy the client ID and secret into Supabase and switch Google on.

Learners see `<project>.supabase.co` on Google's page, because the Free plan has no custom domain.

### Facebook

1. In [Meta for Developers](https://developers.facebook.com/apps/), create an app with the use case
   **Authentication and Account Creation**, and make sure both `public_profile` and `email` are added.
2. In the Facebook Login settings, add the callback URL under **Valid OAuth Redirect URIs**.
3. Under **Settings > Basic**, add an icon, the privacy policy address above, and
   `https://o88p9a.github.io/AI-learning/privacy.html#delete` for data deletion.
4. Copy the App ID and App Secret into Supabase and switch Facebook on. Some people have no email
   address on Facebook, so allow users without an email there.
5. Publish the app. Until it is live, only people with a role in it can sign in. Facebook may review
   it first, which [usually takes one to five working days](https://supabase.com/docs/guides/auth/social-sign-in/auth-facebook).

### GitHub

Create an [OAuth app](https://github.com/settings/applications/new) with the callback URL, and copy its
ID and secret into Supabase. There is no review.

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
repository (needs Docker), and put the two values it prints in `.env.local`, as `VITE_SUPABASE_URL` and
`VITE_SUPABASE_PUBLISHABLE_KEY`. Without that, `npm run dev` uses the live project.
