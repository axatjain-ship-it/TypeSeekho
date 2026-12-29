# TypeSeekho --- Tech Stack

**Project:** TypeSeekho\
**Purpose:** Browser-based typing education, practice, games, tests, and
progress tracking\
**Budget requirement:** ₹0 for development and the initial MVP\
**Architecture:** Local-first, static deployment, no required paid
backend

------------------------------------------------------------------------

## 1. Core decisions

  -----------------------------------------------------------------------------
  Layer                Technology        Purpose              Cost
  -------------------- ----------------- -------------------- -----------------
  Language             TypeScript        Type safety across   Free
                                         the application

  UI library           React             Interactive lessons, Free
                                         drills, games, and
                                         dashboards

  Build tool and dev   Vite              Fast development and Free
  server                                 static production
                                         builds

  Routing              React Router      Navigation between   Free
                                         app sections

  Styling              Tailwind CSS      Responsive styling   Free
                                         and design tokens

  UI primitives        shadcn/ui + Radix Accessible,          Free
                       UI                customizable
                                         interface components

  Icons                Lucide React      Consistent interface Free
                                         icons

  Local persistence    IndexedDB through Persist progress     Free
                       Dexie.js          across reloads and
                                         browser restarts

  Charts               Recharts          Progress and         Free
                                         typing-performance
                                         charts

  Unit/component tests Vitest + React    Test calculations    Free
                       Testing Library   and UI behavior

  End-to-end tests     Playwright        Test complete user   Free
                                         journeys

  Accessibility checks axe-core          Automated            Free
                                         accessibility checks

  Formatting/linting   Prettier + ESLint Consistent,          Free
                                         maintainable code

  Version control      Git + GitHub Free Source control and   Free
                                         repository hosting

  Hosting              Cloudflare Pages  Host the static      Free plan
                       Free              production build

  Optional future      Supabase Free,    Accounts and         Free plan with
  cloud sync           only if needed    cross-device         limits
                                         synchronization
  -----------------------------------------------------------------------------

**No paid service is required for the MVP.** The application must work
without accounts, a server, API keys, or a cloud database.

Free plans and quotas can change. Do not add a service that requires
payment to keep the MVP running.

------------------------------------------------------------------------

## 2. Why use React + Vite instead of Next.js?

TypeSeekho is primarily an interactive client-side learning application.
Its lessons, keyboard input, games, tests, and progress calculations can
run in the browser.

React + Vite is selected because it: - Produces a static site that can
be hosted on a free static-hosting plan. - Does not require a server
runtime for the core experience. - Keeps deployment and configuration
relatively simple. - Supports TypeScript, React Router, Tailwind CSS,
and the testing tools selected here. - Avoids introducing a backend
framework before the product needs one.

Next.js is not required for the MVP. Reconsider it only if server
rendering or substantial server-side functionality becomes necessary.

------------------------------------------------------------------------

## 3. Application architecture

``` text
User
  |
  v
React + TypeScript application
  |
  +--> Learn: 10 progressive lessons
  +--> Practice: keyboard-row, hand, word, and sentence drills
  +--> Play: Catch the Letter and Rocket Typing
  +--> Test: timed typing assessments
  +--> Progress: history, achievements, and weak-key suggestions
  |
  v
Typing engine and scoring functions
  |
  +--> WPM and accuracy calculations
  +--> Key-level correct/incorrect counts
  +--> Lesson unlock and star thresholds
  +--> Game scores and test summaries
  |
  v
Dexie.js / IndexedDB
  |
  +--> Lesson progress
  +--> Session summaries
  +--> Test results
  +--> Key-level performance
  +--> Achievements and settings

Optional future sync:
Browser local data <--> Supabase Free plan
```

### Critical performance rule

Typing input, character matching, game timing, scoring, and immediate
feedback must run locally. Do not make a network request for every
keystroke.

### Critical privacy rule

Never send or retain the actual text typed by users for analytics or
session history. Store only the information needed for learning, such as
WPM, accuracy, error counts, duration, and per-key correct/incorrect
totals. If sample prompts are part of the curriculum, keep those prompts
in application content rather than recording users' input.

------------------------------------------------------------------------

## 4. Data storage

### Default: IndexedDB with Dexie.js

Use IndexedDB for structured local progress. It is more suitable than
`localStorage` for a growing session history and structured records.

Suggested local tables:

  -----------------------------------------------------------------------
  Table                               Example fields
  ----------------------------------- -----------------------------------
  `lessonProgress`                    `lessonId`, `completed`,
                                      `bestAccuracy`, `bestWpm`, `stars`,
                                      `updatedAt`

  `lessonAttempts`                    `id`, `lessonId`, `wpm`,
                                      `accuracy`, `errorCount`,
                                      `durationMs`, `createdAt`

  `practiceSessions`                  `id`, `drillType`, `wpm`,
                                      `accuracy`, `durationMs`,
                                      `createdAt`

  `gameSessions`                      `id`, `gameType`, `score`,
                                      `accuracy`, `durationMs`,
                                      `createdAt`

  `typingTests`                       `id`, `durationSeconds`, `wpm`,
                                      `accuracy`, `errorCount`,
                                      `createdAt`

  `keyStats`                          `key`, `correctCount`,
                                      `incorrectCount`, `updatedAt`

  `achievements`                      `achievementId`, `unlockedAt`

  `settings`                          `key`, `value`
  -----------------------------------------------------------------------

Use TypeScript types for these records and version Dexie database
migrations when the schema changes.

### Data controls

-   Provide a clear-progress action with a confirmation step.
-   Provide export/import of a progress backup if feasible.
-   Handle missing, corrupt, or outdated local data gracefully.
-   Explain that clearing browser site data can erase local progress.
-   Do not promise that local browser storage is a permanent backup.

------------------------------------------------------------------------

## 5. Typing engine and metrics

Implement the typing engine as pure TypeScript functions wherever
possible. Keep it separate from React UI components so that calculations
are easy to test.

Required calculations and rules: - WPM using a documented convention
(commonly five characters per word). - Accuracy and error counting. -
Handling of backspace, punctuation, capitalization, and Shift. - Lesson
completion and sequential unlocking. - Star thresholds: 1 star at 70%
accuracy, 2 at 85%, and 3 at 95%, as specified by the product
requirements. - Key-level performance and weak-key recommendations. -
Game scoring, level progression, pause, restart, and completion. -
Configurable typing-test duration and difficulty.

Keep lesson content, keyboard mappings, scoring rules, and thresholds in
configuration or typed data files rather than scattering them throughout
components.

------------------------------------------------------------------------

## 6. State management and routing

### State management

Start with React state and context for simple shared UI state. Add
Zustand only if cross-page state becomes difficult to manage. Zustand is
free, but an additional dependency is not necessary before the
complexity justifies it.

Keep persisted learning data in Dexie rather than duplicating the same
data in several global state stores.

### Suggested routes

  Route                      Purpose
  -------------------------- -----------------------------------------
  `/`                        Home dashboard
  `/learn`                   10-lesson curriculum
  `/learn/:lessonId`         Individual lesson
  `/practice`                Practice drills
  `/play`                    Game selection
  `/play/catch-the-letter`   Catch the Letter
  `/play/rocket-typing`      Rocket Typing
  `/test`                    Timed typing tests
  `/progress`                Statistics and weak-key recommendations
  `/help`                    Help and finger guide
  `/privacy`                 Privacy information

------------------------------------------------------------------------

## 7. Styling and design system

-   **Tailwind CSS:** layout, responsive design, spacing, and utility
    styles.
-   **shadcn/ui:** customizable accessible components where appropriate.
-   **Radix UI:** accessible primitives used by selected components.
-   **Lucide React:** icons.
-   **Recharts:** charts on the Progress page.
-   **CSS variables:** shared color, radius, and theme tokens.

Keep the interface responsive and keyboard-accessible. Use visible focus
states, readable contrast, and labels that do not rely on color alone.
Typing activities should prioritize physical-keyboard use while
remaining usable on smaller screens.

------------------------------------------------------------------------

## 8. Testing and code quality

### Unit and component tests

Use Vitest and React Testing Library to test: - WPM and accuracy
calculations. - Error and backspace behavior. - Star thresholds and
lesson unlocking. - Weak-key recommendations. - Game scoring and test
completion. - IndexedDB persistence and clearing. - Empty states and
progress summaries.

### End-to-end tests

Use Playwright to verify: - A new user can complete a lesson. - Progress
survives a page refresh. - Tests save their results. - Games can pause,
restart, and finish. - Responsive navigation works. - Clearing progress
removes saved records. - Typed text is not sent to analytics.

Run automated accessibility checks with axe-core and perform manual
keyboard-navigation checks.

------------------------------------------------------------------------

## 9. Deployment and Git workflow

### Free deployment

1.  Keep the project in a GitHub repository.
2.  Build the static site with Vite.
3.  Connect the repository to Cloudflare Pages.
4.  Configure the build command as `npm run build`.
5.  Set the output directory to `dist`.
6.  Configure single-page-app fallback behavior so direct navigation to
    app routes works.
7.  Use the free hosting subdomain initially; a custom domain is
    optional and may cost money.

Do not add paid analytics, paid fonts, paid APIs, or services that
require a billing account for the core application.

### Local development

Install Node.js LTS and Git from their official websites. Both are
available at no cost.

Typical commands after project setup:

``` bash
npm install
npm run dev
npm run test
npm run build
npm run preview
```

The exact scripts must match `package.json`.

------------------------------------------------------------------------

## 10. Optional cloud synchronization --- future phase only

The MVP does not require accounts or a cloud database. If cross-device
synchronization becomes important, evaluate the Supabase Free plan.

Before enabling it: - Verify the current free-plan limits and
project-pause policy. - Make synchronization optional. - Keep the app
usable offline and when cloud services are unavailable. - Enable Row
Level Security (RLS) on every exposed user-data table. - Ensure users
can access only their own records. - Never expose a Supabase
service-role key or other server secret in client code. - Do not sync
raw typed content. - Test account deletion, sync conflicts, and
local-data recovery.

Do not introduce cloud sync if the required usage exceeds free quotas
and the project must remain at ₹0.

------------------------------------------------------------------------

## 11. Cost policy

The following rules are mandatory:

1.  **₹0 is the target operating cost.** Prefer free and open-source
    tools.
2.  No paid subscriptions are required to develop, run, or launch the
    MVP.
3.  Do not purchase a domain, paid template, paid component library, or
    premium API without explicit approval.
4.  Do not enable paid upgrades or usage-based services automatically.
5.  Check current free-tier limits before adopting any hosted service.
6.  Keep core typing features functional without a network connection
    after the application has loaded, where practical.
7.  Avoid paid analytics. If product metrics are needed, calculate them
    locally and do not collect typed content.
8.  Document any future feature that could create a cost before
    implementing it.

**Important:** "Free plan" services have limits and their policies can
change. The initial local-first, static-hosted MVP minimizes cost risk,
but no third-party hosting provider can be guaranteed to remain free
forever.

------------------------------------------------------------------------

## 12. Recommended implementation order

1.  Initialize React + Vite + TypeScript.
2.  Configure Tailwind CSS, routing, and the shared design system.
3.  Build the application shell and responsive navigation.
4.  Implement typed lesson content and the keyboard/finger guide.
5.  Build the typing engine and unit tests.
6.  Implement Dexie persistence and data-clearing controls.
7.  Add practice drills and weak-key recommendations.
8.  Build Catch the Letter and Rocket Typing.
9.  Add timed tests and the Progress dashboard.
10. Run accessibility, responsive, persistence, and privacy checks.
11. Deploy to the free Cloudflare Pages plan.
12. Consider optional cloud sync only after the local-first MVP is
    complete.

## Final decision

**Use React + Vite + TypeScript + Tailwind CSS + Dexie.js + Cloudflare
Pages.** This is the simplest stack for delivering TypeSeekho's core
features without requiring a paid backend or subscription. Keep Supabase
as an optional future addition rather than a dependency of the initial
release.
