# integrity-emulator-prod

A mock online course for testing the Integrity Advocate **proctoring solution**. It opens straight on three short
quizzes, and the Integrity Advocate participant interface embedded on each quiz page walks the visitor through a
proctored session.

```
Home (the quizzes) ─▶ Quiz page ─▶ <script src="https://ca.integrityadvocateserver.com/participants/integrity
                                     ?appid=…&participantidentifier=reviewer-…&activityid=quiz-1|quiz-2…">
                                   the participant interface takes over: photo, ID, rules, monitoring

/admin ─▶ signs an LTI launch in the browser ─▶ the form posted into an iframe:
                           the IA Admin widget (AdminParticipants) listing the course and the quizzes
```

## Run it

```bash
pnpm install          # also installs the git hooks (.githooks) via `prepare`
pnpm dev              # http://localhost:3011
pnpm validate         # format check, lint, type-check, tests, build
pnpm build            # dist/: a static site, serve with any web server + SPA fallback (public/.htaccess)
```

Node 24 and pnpm 11. Formatting and linting are oxfmt and oxlint, enforced by the pre-commit hook; commit subjects
are Conventional Commits, enforced by the commit-msg hook.

## What is configured, and where

| Where             | What                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `src/config.ts`   | `API_BASE_URL` (`https://ca.integrityadvocateserver.com`), the production endpoint            |
| `src/config.ts`   | `LTI_ADMIN_LAUNCH_URL`, the IA server's Admin widget endpoint                                 |
| `src/quizzes.ts`  | The course and the three quizzes: activity id, title, activation name, full screen or demo    |

Those are the committed defaults. `.env` can override the endpoint at build time (`VITE_API_BASE_URL`), and
supplies the app the site uses (`VITE_APP_ID`, required) and that app's secret for the admin page
(`VITE_APP_SECRET`); see `.env.example`. The app id and the secret must belong to the same app.

| Quiz                      | Activity | Activation name            | Full screen                   |
| ------------------------- | -------- | -------------------------- | ----------------------------- |
| `Quiz 1: full screen on`  | `quiz-1` | `Review - full screen on`  | on                            |
| `Quiz 2: full screen off` | `quiz-2` | `Review - full screen off` | off                           |
| `Quiz 3: demo level`      | `quiz-3` | `demo`                     | as the demo activation has it |

The activation name `demo` is the one Integrity Advocate resolves to the app's demo activation. A demo session uses
no license.

## What production needs

- **This site's origin added to the domain list in the admin tab**, for every origin it is served from
  (`http://localhost:3011` for local runs). Without it the participant script refuses the page.
- **Quizzes 1 and 2 enabled**, and the two activations above on the review app. Full screen is a rule of the
  activation, not something this site can switch. Do this from the admin page (below) or the IA admin.

## The admin page

The `/admin` page signs an LTI 1.0 launch of the IA Admin widget itself (`src/lib/lti.ts`: OAuth 1.0 HMAC-SHA1
over the form fields, keyed by the review app's secret) and posts it into an iframe at `LTI_ADMIN_LAUNCH_URL`
(`src/config.ts`). The launch lists the course and the three quizzes; the
widget identifies activities as `<courseId>_<activityId>`, so quiz 1 is listed as `emulator_quiz-1`.

The secret comes from `.env` (copy `.env.example`):

```
VITE_APP_SECRET=<the review app's secret>
```

It must be the secret of the app the site uses (`VITE_APP_ID`): with
another app's secret the widget answers "OAuth signature provided does not match generated signature".

Without it the page says what is missing and the quizzes work as usual.

## Who the participant is

Integrity Advocate sees the participant as:

| Field      | Value                                                | Example                                         |
| ---------- | ---------------------------------------------------- | ----------------------------------------------- |
| Identifier | `reviewer-` plus 10 random lowercase letters/digits  | `reviewer-abc123def4`                           |
| Name       | Always "Joe River"                                   | Joe River                                       |
| Email      | `jo-tester+<identifier>@integrityadvocate.com`       | `jo-tester+reviewer-abc123def4@integrityadvocate.com` |

## Layout

```
src/
  config.ts                   the production endpoint and app
  quizzes.ts                  the course and the three quizzes (+ test)
  main.tsx, router.tsx        boot, the three routes
  lib/identity.ts             the per-browser participant (+ test)
  lib/participant.ts          the participant script URL, the Admin widget's activity id (+ test)
  lib/lti.ts                  the Admin widget launch, signed in the browser (+ test)
  lib/integrity-interface.ts  IA_Ready / endSession, as a hook
  components/ui.tsx, layout.tsx, quiz-form.tsx
  routes/home.tsx, quiz.tsx, admin.tsx
```
