# Saving learning progress

**Decision:** progress lives in `localStorage`, with file export and import for backup and moving
between devices. Learners who sign in also have it in Supabase, which keeps their devices in step and
records their study sessions. [accounts.md](accounts.md) explains how that works and how to switch it on.

## What is saved

One small JSON document: which sections have been read, and every finished quiz attempt with its
date, score and missed questions. Interview questions are saved the same way, under
`interview-<question id>`, with the points the learner missed. What the learner said or typed is not
saved. The document should stay in the kilobytes for years.

The boards of the design exercises are saved in the browser only, also for learners who sign in.

The site is static, so there is no server to keep secrets or data. Any option beyond the browser
needs a third party and a sign-in.

## Options

| Option | Works across devices | Needs an account | Main drawback |
| --- | --- | --- | --- |
| **localStorage** (chosen) | No | No | Lost if site data is cleared |
| IndexedDB | No | No | Asynchronous and more code, with no gain at this size |
| **File export and import** (chosen) | By hand | No | Only as fresh as the last export |
| GitHub Gist | Yes | GitHub | The learner has to create a token and keep it in the browser |
| **Supabase** (chosen, optional) | Yes | Yes | A service to configure, secure and keep running |
| Vercel | Yes | Yes | Hosts the site, but the database and the sign-in come from other services |

Details behind the table:

- **localStorage and IndexedDB** share the same lifetime. Safari removes both after seven days of
  Safari use without any interaction with the site ([WebKit](https://webkit.org/?p=10218)). Moving to
  IndexedDB would not avoid that. It becomes worthwhile for large data, such as embeddings for an
  in-browser RAG lesson.
- **Shared origin.** Every project site under `<user>.github.io` has the same origin, so sites can
  read each other's storage. The key is namespaced to prevent collisions, and nothing secret should
  be stored. This also counts against keeping a GitHub token there.
- **GitHub sign-in without a pasted token** needs a server to complete the exchange, which a static
  site does not have.
- **Supabase** is built to be called from a browser with a public key, so it works from GitHub Pages.
  Access rules on the database then do all the protecting. Its free plan includes the database and
  sign-in, with passwords or accounts such as Google, for 50,000 monthly users and 500 MB
  ([pricing](https://supabase.com/pricing)).

## How the code is split

`ProgressStore` (`src/lib/progress.ts`) depends on a three-method `ProgressBackend`: `read`, `write`
and `watch`. The document has a `version`, and merging two copies gives the same result in any order.
That is what lets `src/account/sync.ts` keep `localStorage` as the copy the site works from, send what
the account does not have yet, and merge what it receives.
