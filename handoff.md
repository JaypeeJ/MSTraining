# Workbench: Microsoft tools training site. Handoff document

Last verified state: **all 19 tools are built (84 lessons)**. All automated tests pass (`npm test`) and all thirteen browser suites in `tests/browser/` pass with no console errors. The app can run in two modes: **local** (built-in Node server and SQLite) or **cloud** (Vercel static hosting plus Supabase login and database, see 5.1 and `SETUP-SUPABASE.md`). Cloud mode is tested only against a simulated Supabase.

---

## 1. Goal and requirements (from the owner)

Build a training website for **all Microsoft tools**. The owner's requirements, in their words and in summary:

- **End goal:** the learner becomes an **expert**: efficient and effective, and able to **understand the logic behind the skills**, not just click through steps.
- **Interactive:** activities must **mimic each Microsoft tool's layout and function** so the learner feels familiar.
- **Uncluttered:** each page of the site is separate, one purpose per page.
- **Accounts and data:** it must have **login, registration, and a database** storing users and their progress.
- **Deployment:** the owner **will deploy it online themselves**.
- **Delivery:** the code delivered as a downloadable folder of files.
- **Sequencing instruction (latest):** "let's complete all tools, then we can make them better or add harder things."

### The 19 tools in scope

Excel, Word, PowerPoint, Outlook, Teams, OneNote, OneDrive, SharePoint, Access, Project, Visio, Publisher, Power BI, Power Automate, Power Apps, Forms, Planner, Loop, Copilot.

## 2. Expected end result

A website where a learner registers, logs in, and sees a dashboard of tools with progress. Each tool has a lesson list. Each lesson has three required stages and one optional one:

1. **Why it works:** short explanation of the logic, plus one multiple-choice question.
2. **Guided practice:** a task in a simulator that looks and behaves like the real app, with the steps shown.
3. **On your own:** a similar task with different data and no steps (a hint costs points).

4. **Speed run (optional):** the same task as "On your own" against the clock, scored on time and steps, so the skill becomes automatic.

Every completed stage is scored and saved to the database. The dashboard shows overall progress, a "Continue" card, and a "Worth another try" list of any guided, on-your-own or speed-run score below 80. Each lesson also has a "now try it in the real app" note. After all 19 tools exist, the owner wants to deepen them: harder lessons, timed challenges, more simulator features.

## 3. Status at a glance

All 19 requested tools are live on the dashboard (nothing is "coming soon").

| Tool | Lessons | Engine file |
|---|---|---|
| Excel | 14 | `sheet.js` |
| Word | 9 | `word.js` |
| PowerPoint | 9 | `slides.js` |
| Outlook | 7 | `outlook.js` |
| Teams | 3 | `teams.js` |
| OneNote | 3 | `onenote.js` |
| OneDrive | 3 | `files.js` (OneDriveSim) |
| SharePoint | 3 | `files.js` (SharePointSim) |
| Access | 3 | `access.js` |
| Project | 3 | `project.js` |
| Visio | 3 | `canvas.js` (VisioSim) |
| Publisher | 3 | `canvas.js` (PublisherSim) |
| Forms | 3 | `steps.js` (FormsSim) |
| Power Automate | 3 | `steps.js` (PowerAutomateSim) |
| Planner | 3 | `planner.js` |
| Loop | 3 | `loop.js` |
| Power BI | 3 | `powerbi.js` |
| Power Apps | 3 | `powerapps.js` |
| Copilot | 3 | `copilot.js` |

Total: 84 lessons. Excel (14 lessons), Word (9), PowerPoint (9) and Outlook (7) have been deepened. The other 15 tools have 3 lessons each and are the next place to add content (see `improvement-plan.md`).
## 4. How to run, test, and deploy

- **Requires Node 22.5 or newer.** There are no npm dependencies; the server uses only Node built-ins (`http`, `crypto`, `fs`, and `node:sqlite`).
- Run: `npm start`, then open http://localhost:3000.
- Tests: `npm test` runs `server/test.js` (server API plus every lesson solution headlessly). It takes about 3 seconds.
- Browser tests (need Python 3 with Playwright and Chromium installed): run from the project root, for example `python3 tests/browser/phase4_tools.py`. Each script starts its own server on a private port with a temp database and prints a line per lesson plus `real errors: none`. Files: `excel_basics.py`, `word_powerpoint.py`, `phase3_tools.py`, `excel_deeper.py`, `phase4_tools.py`, `phase5a_tools.py` (Forms, Power Automate, Planner, Loop), `phase5b_tools.py` (Power BI, Power Apps, Copilot), `deeper_word.py`, `deeper_ppt.py` and `deeper_outlook.py` (the new Word, PowerPoint and Outlook lessons), `appearance.py` (themes, skip link, dashboard layout, lesson aids, colour contrast in both themes, phone-width overflow), `improvements.py` (landing page, shuffled quiz, dashboard continue and review, scores on lists, speed run), and `cloud_mode.py` (the Supabase flows against `tests/mock-supabase.js`: sign-up, confirmation link, saving and best score, data isolation between users, token refresh, forgot and reset password, account deletion). Run all of them after any change to shared code (`lesson.js`, `style.css`, `ui.js`, `base.js`, `app.js`, `dashboard.js`).
- **Deploy:** needs a Node host with a **persistent disk** (the database is a file). Environment variables: `NODE_ENV=production` (Secure cookies, HSTS), `TRUST_PROXY=1` behind a proxy, `DATA_DIR=/data` (disk mount), `PORT`. A `Dockerfile` is included. Details are in `README.md`. Back up `training.db`.

- **Cloud deployment (Vercel + Supabase):** follow `SETUP-SUPABASE.md`. Summary: run `supabase/schema.sql` in Supabase, put the Project URL and anon key in `public/assets/js/config.js`, deploy `public/` and `api/keepalive.js` on Vercel with `vercel.json`. No persistent disk is needed in this mode.
## 5. Server implementation (`server/server.js`)

Single file, zero dependencies.

- **Database:** SQLite file at `DATA_DIR/training.db` (WAL mode, foreign keys on). Tables:
  - `users(id, name, email UNIQUE, pass, created)`: `pass` is `salt:hash` using scrypt, compared with `timingSafeEqual`.
  - `sessions(token, user_id, expires)`: `token` is the SHA-256 of a random 32-byte value; the cookie holds the raw value. 14-day expiry; expired rows purged every 10 minutes.
  - `progress(user_id, tool, lesson, stage, best, updated)`: primary key on the first four. `best` keeps the highest score.
  - `attempts(id, user_id, tool, lesson, stage, score, seconds, steps, created)`: one row per completed attempt.
- **API (JSON):**
  - `POST /api/register`, `POST /api/login`, `POST /api/logout`
  - `GET /api/me`
  - `GET /api/progress` returns `{progress:[...], attempts:[last 20]}`
  - `POST /api/progress` with `{tool, lesson, stage, score, seconds, steps}`; validated (tool `^[a-z]{2,20}$`, lesson `^[\w-]{1,40}$`, stage one of `why|guided|unguided|challenge`, integers in range).
- **Security in place:** HttpOnly + SameSite=Lax cookie (Secure in production), POST requires `application/json`, 20 KB body limit, rate limits (register 10 per 15 min per IP; login 15 per IP and 10 per email per 15 min), generic login error, path-traversal-safe static serving, and these headers: CSP `default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'`, nosniff, X-Frame-Options DENY, Referrer-Policy, HSTS in production. Users can only read and write their own progress (queries are keyed on the session user).
- **Static files:** everything in `public/` is served; a directory serves its `index.html`.
- **Local mode does not have:** email verification, password reset, an admin view, CSRF tokens (SameSite plus JSON-only is the current defence). It does have account deletion (`POST /api/delete-account`). Cloud mode provides verification, reset and deletion through Supabase. **Scores are calculated in the browser**, so they are not tamper-proof (fine for learning, not for certification).


### 5.1 Cloud mode (Supabase + Vercel)

- **Switch:** `public/assets/js/config.js` sets `window.APP_CONFIG = {supabaseUrl, supabaseAnonKey}`. If both are empty the site uses local mode. For local testing the Node server can serve the same config from the environment (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) and allow the connection with `CSP_CONNECT`.
- **Same interface:** `app.js` exposes one `api(path, body)` used by every page. `legacyApi` calls `/api/*`; `cloudApi` calls Supabase. Page code is identical in both modes.
- **Auth:** Supabase Auth REST endpoints, called with `fetch` (no library): `POST /auth/v1/signup`, `/token?grant_type=password`, `/token?grant_type=refresh_token`, `GET/PUT /auth/v1/user`, `POST /logout?scope=local`, `/recover`, `/resend`. The session ({access_token, refresh_token, expires_at, user}) is kept in `localStorage` under `wb.session`; the access token is refreshed automatically when it is about to expire (one refresh shared per page). Tokens in localStorage are readable by any script on the page, so the CSP (`script-src 'self'`, no inline scripts) is the main defence.
- **Email links:** confirmation and reset links return to the site as `#access_token=...&type=signup|recovery` (implicit flow). `app.js` stores the session, removes the hash from the address bar and redirects (`/dashboard.html` or `/reset.html`). Errors in the hash are shown as a message on the form.
- **Data:** `supabase/schema.sql` creates `training_progress` and `training_attempts` (user id defaults to `auth.uid()`, cascade delete from `auth.users`, CHECK constraints mirror the old server validation). **Row Level Security is on with SELECT-only policies**; the browser cannot insert or update directly. Writes go through `training_save_progress()` (security definer, uses `auth.uid()`, keeps the best score with `greatest()`, limits 30 saves per minute) and `training_delete_account()`. `training_ping()` is for the keep-alive job.
- **Pages added:** `forgot.html`, `reset.html`, `account.html` (delete my account, requires typing DELETE), `privacy.html` (template; the owner must add a contact address).
- **Hosting:** Vercel serves `public/` as static files; `vercel.json` sets the security headers (CSP with `connect-src 'self' https://*.supabase.co`) and a daily cron for `api/keepalive.js`. The old server-side rate limiting is replaced by Supabase's own limits and the 30-saves-per-minute rule.
- **Testing:** `tests/mock-supabase.js` imitates the endpoints above (including CORS, token expiry and refresh-token rotation, row-level isolation, constraint errors). It is written from the documented API and is not the real service, so real error wording and edge cases may differ.

## 6. Front-end implementation

### 6.1 Pages (all in `public/`)

- `index.html` landing, `register.html`, `login.html`, `dashboard.html`.
- Per tool folder (`excel/`, `word/`, ...): `index.html` (lesson list), `lesson.html` (runs one lesson via `?id=<lessonId>` and a `#why|#guided|#unguided` hash), and `lessons.js` (lesson content).
- **Important:** there are **no inline scripts or inline event handlers** anywhere, because the CSP blocks them. All JS is in `public/assets/js/`. Inline `style=""` attributes are allowed.

### 6.2 Shared scripts (`public/assets/js/`)

- `app.js`: the single `api()` helper (local server or Supabase, see 5.1), `requireLogin()`, and the handler for the register, login, forgot and reset forms. `config.js` holds the cloud settings. `account.js` runs the account page.
- `dashboard.js`: overall progress, the Continue card (next unfinished stage after the last attempt, else the first unfinished lesson), tool cards, the "Worth another try" list (best score under 80, excluding the Why stage) and recent activity. The array `order` lists which tools are live; the `later` array lists "coming soon" tools.
- `path.js`: draws a tool's lesson list, grouped by each lesson's `group` field, with the best score for each stage.
- `lesson.js`: the generic lesson runner (below).
- `ui.js` (`AppUI.shell`): the shared app frame (title bar, tabs, ribbon, body, status bar, modal dialog) used by every simulator except Excel, Word, and PowerPoint, which build their own frames.
- `base.js` (`SimBase`): small base class used by the Phase 4+ engines (`op()` counts a step then renders and calls `onChange`; `flash()`; `focus()`).

### 6.3 The catalog pattern

Each tool's `lessons.js` is wrapped in an IIFE (`(function(){ ... })();`) so top-level names from different files cannot collide on the dashboard, which loads all of them. It ends with:

```js
if (typeof module !== 'undefined') module.exports = LESSONS_ARRAY;
else (window.CATALOG = window.CATALOG || {}).<tool> = { name: 'Display Name', lessons: LESSONS_ARRAY };
```

`module.exports` lets `server/test.js` load the lessons in Node. `window.CATALOG` is what `lesson.js`, `path.js`, and `dashboard.js` read.

### 6.4 The lesson runner (`lesson.js`)

`lesson.html` has `<body data-tool="outlook" data-sim="OutlookSim">`. The runner looks up `CATALOG[tool]`, finds the lesson by `?id`, and renders three stage tabs.

- **Why stage:** renders `why` (trusted HTML) and the quiz. Answer options are **shuffled on every load** (the data keeps the correct answer at index `a`; the radio values carry the original index). A correct answer saves a `why` score of 100.
- **Practice stages:** creates `new window[data-sim](el, {onChange})`, calls `sim.load(setup, target)` and `sim.focus()`. On every `onChange(sim)` it runs `g.warn(sim)` (shows a message if the learner took a wrong approach) and `g.check(sim)`; when `check` returns true the stage is finished.
- **Speed run (`#challenge`):** re-runs the lesson's **unguided** task and setup, behind a "Start the speed run" cover so the clock does not start while reading. Target time is `lesson.speed` if set, otherwise `par * 12 + 20` seconds. Score = `max(30, min(100, 100 - 10 * extra steps - 2 * seconds over target))`; no hint. Saved as stage `challenge`. Speed runs do **not** count toward the completion percentages (those use the three required stages only).
- **Scoring (other stages):** `score = max(30, 100 - 10 * max(0, steps - par) - (hint used ? 20 : 0))`. The result panel shows steps vs `par`, seconds, and shortcuts used (`sim.keys`). After the unguided stage it shows the lesson's `real` note ("try it in the real app").
- Results are saved with `POST /api/progress`; the stage tab gets a tick.

### 6.5 Lesson schema

```js
{
  id: 'kebab-id', group: 'optional list heading', title: '...', time: '8 min',
  summary: 'one line for the list page',
  why: '<p>HTML explanation of the logic</p>',
  quiz: { q: '...', opts: ['correct', 'wrong', 'wrong'], a: 0 },        // a = index of the correct option
  guided:   { task: 'HTML', steps: ['...'], par: 2, setup: {...}, check: s => bool, warn: s => 'message or ""', target: 'A1' /* Excel only */ },
  unguided: { task: 'HTML', hint: '...',    par: 2, setup: {...}, check: s => bool, warn: s => '...' },
  real: 'how to try this in the real Microsoft app'
}
```

Rules every lesson follows:

- `check` must be **false on the untouched setup** (tests enforce this) and must reject wrong approaches that look right (for example a typed number instead of a formula).
- `par` is the number of **steps** an efficient learner needs. Steps are counted by the engine (see 6.6), so `par` must match the engine's counting for that lesson.
- The unguided task uses different data from the guided one.
- `warn` explains **why** a plausible wrong approach is wrong (this is where the "logic" teaching lives).

### 6.6 Step-counting conventions (keep consistent)

- A ribbon or toolbar button that performs an action counts **1**.
- A dialog counts **1 when opened** (where noted) and **1 on confirm**, except where `par` in the lesson says otherwise. Check each engine's `op`/`steps++` calls before choosing `par`.
- Typing into a field counts **1 per field per focus** (first input), not per keystroke.
- Selecting rows, cells, or objects does **not** count, except in Excel lessons that set `_nav: true` (then every move and selection counts).
- Keyboard shortcuts increment `sim.keys`; they also count as steps through the action they trigger.
- Always check headless step counts in `server/test.js` when you set `par`.

### 6.6 Appearance and learning aids

- **Theme (`theme.js`, `style.css` "Theme v2"):** colour tokens (`--paper`, `--ink`, `--card`, `--green`, ...) with a light and a dark set. Follows the device setting until the visitor uses the toggle in the header, then remembers it in `localStorage` (`wb.theme`). The simulators stay light on purpose (they imitate the real apps). A test checks text contrast is at least 4.5:1 in both themes for the main pages.
- **Skip link and landmarks:** every page has a "Skip to main content" link and `<main id="content">` (the lesson container uses `#main`, so the skip target has a different id).
- **Dashboard (`dashboard.js`):** five categories (Create and present; Data and analysis; Communicate and plan; Store and share; Automate, build and AI), each tool a card with a two-letter monogram in the category colour (no Microsoft logos or colours), a progress bar and "n of m lessons". Progress ring, Continue card, "Worth another try" list and recent activity as before.
- **Learning aids (`lesson-extras.js`):** for every lesson, a goal, a key idea and two common mistakes, keyed `tool/lesson-id`. `lesson.js` shows them beside the explanation on the Why stage and repeats the key idea ("Remember") after practice. The text is escaped before display; `server/test.js` fails if any lesson lacks aids or an aid is missing a lesson. **When you add a lesson, add its entry here.**
- **Lesson header:** chips for tool, group and time, and the four stages as pills.
- **Landing page:** trust row (free, no ads), the four stages explained, screenshots, the 19 tools grouped by category, and the Microsoft trademark disclaimer.

## 7. Simulator engines

Each engine is a class with `constructor(root, {onChange})`, `load(setup, target)`, `focus()`, `steps`, `keys`, plus **model methods that work without a DOM** (`new Sim(null)`), so `server/test.js` can replay lesson solutions in Node. UI code is only in `build()`/`render()`.

- **Excel (`sheet.js`)**: 10 columns by 20+ rows (`setup._rows` for a longer sheet, `setup._nav: true` to count navigation). Formula parser compiles to closures (no `eval`; lazy IF). Supports `+ - * / &`, comparisons, strings, TRUE/FALSE, ranges, and `SUM AVERAGE MIN MAX COUNT IF AND OR NOT ROUND SUMIF COUNTIF VLOOKUP XLOOKUP` (VLOOKUP approximate mode uses a real binary search, so unsorted lists give wrong answers like Excel). Relative and absolute references with fill-down and paste shifting, F4 cycling, AutoSum, undo (snapshots cells, chart, pivot, rules), bold/currency/percent, Ctrl+Arrow/Shift/Home/End/A navigation, sort, filter (dialog), conditional formatting rules, column and line charts (SVG), a PivotTable (rows, values, sum/count/average), Home/Insert/Data ribbon tabs. Errors: `#ERR! #DIV/0! #VALUE! #CIRC! #N/A #REF!`.
- **Word (`word.js`)**: a real `contenteditable` page with Home, Insert, References and Review tabs. Home: bold/italic/underline, bullets and numbering, alignment (Left/Center/Right/Justify, Ctrl+E), Heading 1/2/Normal styles, Find and Replace (Ctrl+H). Insert: tables (dialog, Tab moves between cells and adds a row at the end), header, footer and a page-number field. References: table of contents built from headings and "Update Table". Review: comments anchored to selected text with Resolve and Delete. Check helpers: `has`, `q`, `text`, `count_of`, `align`, `tableData`, `hf`, `headings`, `tocEntries`, `comments`, `words`.
- **PowerPoint (`slides.js`)**: model of slides with five layouts (title, content, two content, section header, blank), a master title colour with per-slide overrides, themes, per-slide transitions with Apply To All, animations (effect plus "one by one"), speaker notes, sections, and a slide-show overlay that reveals bullets one by one. Thumbnail pane with drag reorder, Ctrl+Up/Down, Ctrl+D, Ctrl+M, Delete, F5 and Shift+F5. Tabs live: Home, Design, Transitions, Animations, Slide Show, View.
- **Outlook (`outlook.js`)**: folders (built-in plus custom), compose with To/Cc/Bcc and attachments (a reminder if the text says "attached" but no file is), Reply and Reply All, search operators, flag, archive, delete, rules (from or subject condition; move, flag or delete; run now on the inbox), Send/Receive that delivers waiting mail through the rules, and a calendar week view with New Meeting and a Scheduling Assistant that shows each person's busy times and conflicts. Shortcuts: Ctrl+Shift+M, Ctrl+R, Ctrl+Shift+R, Ctrl+Enter, Delete.
- **Teams (`teams.js`)**: channels, posts, threaded replies, and an @mention picker (only a picked mention counts; hand-typed `@name` does not).
- **OneNote (`onenote.js`)**: sections and pages, To Do / Important / Question tags (DOM-based, stored as `data-tag`), search across all pages.
- **Files (`files.js`)**: one file-manager model with two skins. Folders, upload, move (drag or dialog), share (person plus view/edit role, with "Everyone" and "Anyone with the link" as traps), delete and Recycle bin, version history and restore. SharePoint adds a Status column.
- **Access (`access.js`)**: Table Design dialog (types and primary key), Relationships dialog (requires a primary key on the "one" side), Query Design dialog (fields, criteria, sort, run, save).
- **Project (`project.js`)**: task table (duration and predecessor inputs), Link Tasks, schedule and critical path computed forwards and backwards (slack), cycle protection, Critical Tasks highlight, milestones (duration 0), Gantt bars.
- **Canvas (`canvas.js`)**: SVG drawing surface. Visio skin: Start/End, Process, Decision shapes, a sticky Connector tool with glued connectors, connector labels. Publisher skin: text box, picture, shape, pages, and a Master Page. Shared: align (6 modes), distribute (H/V), drag with snap, type-to-label, Ctrl+A, Delete.
- **Steps (`steps.js`)**: `StepSim` with two skins. `FormsSim` (Choice/Text/Rating/Date questions, title, settings panel: organization-only, one response per person, close date) and `PowerAutomateSim` (one trigger, email/Teams/Planner/approval actions, a Condition, and a Test panel that validates required fields, reports the branch taken, and clears the result when the flow is edited). Item fields are edited through inputs; typing counts one step per field per focus.
- **Planner (`planner.js`)**: buckets and cards, add by typing in a bucket and pressing Enter, card dialog (assignee, progress, priority, due date, bucket; one Save), drag between buckets.
- **Loop (`loop.js`)**: task-list components that appear both on a page and, once shared, in a Teams chat panel from the same live data; `log` records which context (`page` or `chat`) each edit came from.
- **Power BI (`powerbi.js`)**: a fixed 12-row Sales dataset (Region, Product, Amount, Units); bar, card and slicer visuals with field selects; slicers cross-filter the other visuals; a "New measure" dialog accepting `SUM(Sales[Col])`, `AVERAGE(Sales[Col])`, `COUNTROWS(Sales)`. Model helpers: `barData(id)`, `cardValue(id)`.
- **Power Apps (`powerapps.js`)**: Label, Text input and Button controls, a property dropdown (Text, OnSelect) with a formula bar, and Play mode. A small Power Fx evaluator (string literals, `&`, `+`, `Name.Text`, `Notify`, `Set`, `Upper/Lower/Len`, `;`). Strings must be quoted, as in the real product. Pure helpers `evalProp` and `simulatePress` are used by lesson checks.
- **Copilot (`copilot.js`)**: a chat with an "Add content" file picker and a **rule-based practice assistant**. It detects goal, context, audience, format and tone in the prompt; says it cannot see a file when asked to summarize with nothing attached; summarizes attached files in the requested format; drafts with a deterministic template; and applies follow-ups (shorter, friendlier, formal, bullets) to its previous answer. The UI states it is a practice assistant, not the real Copilot.

## 8. Lesson inventory (what the learner gets today)

- **Excel (14):** Foundations (enter data, formulas and references, SUM/AutoSum, relative references and fill down, absolute references, formatting); Speed (keyboard navigation); Logic and lookup (IF, SUMIF/COUNTIF, VLOOKUP/XLOOKUP); Organise and highlight (sort and filter, conditional formatting); Summarise and present (charts, PivotTables).
- **Word (9):** select then format, styles and headings, lists, find and replace; alignment, tables, headers and footers and page numbers, table of contents from headings, comments (add, resolve).
- **PowerPoint (9):** new slides and placeholders, reorder, duplicate and delete, Slide Master; layouts (Two Content, Section Header), transitions with Apply To All, animations (one by one), speaker notes and the slide show (F5 / Shift+F5), sections.
- **Outlook (7):** compose (To/Cc/Bcc), Reply vs Reply All, search and flag; attachments (with the forgot-the-file reminder), inbox triage, rules with folders and Send/Receive, calendar scheduling with a Scheduling Assistant.
- **Teams (3):** right channel, @mentions, thread replies.
- **OneNote (3):** sections and pages, tags, search.
- **OneDrive (3):** folders and moving, sharing with least access, recovering files and versions.
- **SharePoint (3):** upload and metadata, version history, permissions on the right scope.
- **Access (3):** table with primary key, relationships, queries.
- **Project (3):** link tasks, critical path, milestone.
- **Visio (3):** flowchart shapes, connectors, labelled decision branches.
- **Publisher (3):** text boxes, align and distribute, master page.
- **Forms (3):** build a form with a required question, pick the right question type, control who can respond.
- **Power Automate (3):** trigger plus action, condition (branching), test and fix an error.
- **Planner (3):** add and assign tasks, track progress with buckets and status, priority and due dates.
- **Loop (3):** create a component, one live component shown everywhere, assign items.
- **Power BI (3):** bar chart from fields, filter with a slicer, create a measure.
- **Power Apps (3):** add controls and set text (formulas), connect controls with a formula, make a button act.
- **Copilot (3):** write a prompt (goal, context, audience, format), ground the answer in a file, refine instead of starting over.
## 9. What was built last, and what to do next

The final seven tools (Forms, Power Automate, Planner, Loop, Power BI, Power Apps, Copilot) were built in the same pattern as the rest and are covered by headless tests and browser tests. The wiring checklist below is how any further tool should be added.

### 9.1 Wiring checklist for a new tool

1. Create `public/<tool>/lessons.js` using the IIFE and catalog pattern (6.3), with 3 or more lessons.
2. Create `public/<tool>/index.html` (copy `public/word/index.html`, replace the tool name) with scripts in this order: `app.js`, `<tool>/lessons.js`, `path.js`.
3. Create `public/<tool>/lesson.html` (copy `public/outlook/lesson.html`): set `data-tool` and `data-sim` on `<body>`; scripts in order: `app.js`, `<tool>/lessons.js`, `ui.js`, `base.js`, `<engine>.js`, `lesson.js`. **Check `data-sim` exactly matches the engine's global class name** (a generated page once had `Power AutomateSim` with a space and silently failed).
4. In `public/dashboard.html` add `<script src="/<tool>/lessons.js"></script>`.
5. In `public/assets/js/dashboard.js` add the tool key to the `order` array (the `later` array is now empty).
6. Add CSS to `style.css` with unique class names (see section 11).
7. Add headless tests to `server/test.js` (replay every solution, check `check` fails on the untouched setup, trigger every `warn`), then a Playwright script in `tests/browser/`.

### 9.2 Recommended next steps

- Review all lesson text and shortcuts against the real apps (section 10).
- Deepen the tools beyond three lessons each, starting with Word, PowerPoint and Outlook (section 13).
- Add a harder multi-skill challenge mode (the per-lesson speed run already exists).
- Run the cloud mode against the real Supabase and Vercel and fix whatever differs from the simulation (see `SETUP-SUPABASE.md`, step 8).
- Server-side scoring if certificates or badges are ever offered.
## 10. Known limitations

- **Copilot is simulated.** The Copilot assistant is a deterministic rule-based practice tool. Real Copilot output varies and is far richer; the lessons teach prompt habits (goal, context, audience, format, grounding, refining, checking the result), which transfer, but the exact replies do not.
- **Browser vs real Office:** simulators capture the logic and layout of core features, not the full app. Some real shortcuts cannot work in a web page (Ctrl+N, Ctrl+T, Ctrl+W, Ctrl+1 to 9 are reserved by browsers). Where this applies the lesson says so and the `real` note covers the desktop shortcut.
- **Unverified claims:** Microsoft shortcut keys and menu names in lesson text were written from knowledge, not checked against the real apps. A human who uses the tools should review each `real` note and each shortcut.
- **Touch screens:** HTML5 drag and drop does not work on touch; every drag action has a button, dialog, or keyboard alternative except Publisher/Visio object dragging (not required by any lesson).
- **Cloud mode has never run against the real Supabase or Vercel.** It was tested against a simulation built from the documented API. Expect small differences on the first deploy; `SETUP-SUPABASE.md` has a first-deploy checklist.
- **Scores are client-side** and can be forged (the database only checks that values are in range). A determined user could submit perfect scores.
- Supabase free tier: projects pause after a week of inactivity and the built-in email sender is heavily rate-limited; use a keep-alive job and your own SMTP before real use. Vercel Hobby is for non-commercial use only.
- The privacy notice is a template, not legal advice.
- Excel does not simulate named ranges, structured tables, text and date functions, data validation, or multiple sheets.
- No content for accessibility testing beyond labels on inputs; keyboard use of the simulators has been tested only for the shortcuts each lesson teaches.

## 11. Lessons learned (bugs found during development, so they are not repeated)

1. **Inline scripts are blocked by the CSP.** A lesson-list page with an inline `<script>` silently showed nothing. Always use external files.
2. **Top-level names collide.** The dashboard loads every `lessons.js`; two files declaring `const eq` made the later scripts fail silently. Every `lessons.js` is now an IIFE. Keep it that way.
3. **CSS class collisions.** A container class `.on` collided with the "selected" class used on tabs and list items and stretched them to 390px. Use unique container class names; reserve `.on` for selected state.
4. **Re-rendering on mouse-down breaks double-click and focus.** Replacing the clicked element during `mousedown` drops focus to `<body>` and breaks `dblclick`. Update classes in place, or call `preventDefault()` in `mousedown` and focus the container manually (`canvas.js`).
5. **Read dialog values before closing the dialog.** In Access, the sort direction was read after `app.close()` cleared the form. Headless tests missed it; the browser test caught it.
6. **Anchors with `href="#"` change the page hash**, which resets the lesson. Use `<button>` elements.
7. **`new Function` is blocked by the CSP** (no `unsafe-eval`). The Excel formula engine is a hand-written parser for that reason.
8. **Headless tests are not enough.** Several bugs only appeared in the real browser. Always run the Playwright suites.
9. **Test hygiene:** Playwright `goto` to the same URL plus hash does not reload the page and returns stale results. Call `reload()` after `goto` when repeating a lesson.
10. Check that `par` matches the engine's step counting, and test it headlessly.
11. **Dialog bug class, again (Planner).** Values were read from a dialog's inputs after `app.close()` had cleared it. Always read every value into local variables **before** closing a dialog. This was found twice (Access, Planner), only in the browser tests.
12. **Generated pages need checking.** A script-generated `lesson.html` had an invalid `data-sim` value for one tool; a tool page that cannot find its engine just shows an empty frame. The browser suites open every tool's lesson page, which is what catches this.
13. **Playwright `wait_for_function` uses string evaluation, which the CSP blocks.** Use selector waits such as `locator('.msg:not(:empty)').wait_for()` in tests. `page.evaluate` is fine.
14. **HTML `minlength` stops the form submitting** before the app's own check runs, so a short password shows the browser's tooltip, not the app's message.
15. **Supabase sign-up with an existing email** does not return an error when email confirmation is on; it returns a user with an empty `identities` list. `app.js` treats that as "already registered".
## 12. Conventions and decisions

- No Microsoft logos, icons, or assets are used. Layouts imitate the real apps' structure and colours only.
- Plain HTML, CSS, JS (no framework, no build step) so the owner can edit and host it anywhere.
- One purpose per page; lessons are one page each; the simulator is the only interactive area.
- Feedback teaches logic: wrong-but-plausible answers trigger a `warn` explaining why, rather than only failing.
- Unguided tasks use different data to prevent memorising the guided one.

## 13. After all 19 tools: planned improvements (owner's "harder things")

- **Multi-skill challenges:** the per-lesson speed run exists; a harder mode with new tasks that combine several skills is still to do.
- More and harder lessons per tool (Excel next: named ranges, structured tables, text and date functions, data validation, multiple sheets, Power Query ideas), harder Word (sections, TOC, track changes), PowerPoint (animations, transitions), Outlook (rules, calendar), Teams (meetings), and so on.
- Spaced review: resurface skills the learner scored poorly on (the `attempts` table already stores the data).
- Server-side scoring for any certification use (scores are currently client-side). Email verification, password reset, account deletion and a privacy notice are done in cloud mode.
- Certificates or badges, a dedicated progress page per tool, and streaks.

## 14. File map

```
server/server.js          web server, API, SQLite, sessions
server/test.js            node tests (server API, every lesson solution, schema safety rules, keep-alive)
supabase/schema.sql       tables, Row Level Security and functions for cloud mode
api/keepalive.js          Vercel daily job that keeps the free Supabase project awake
vercel.json               static hosting settings, security headers, cron schedule
SETUP-SUPABASE.md         step-by-step cloud deployment guide
tests/mock-supabase.js    simulated Supabase used by tests/browser/cloud_mode.py
tests/make_screenshots.py regenerates public/assets/img/*.png (landing page screenshots)
tests/browser/*.py        Playwright suites (run from project root)
improvement-plan.md       the full improvement roadmap
public/index.html login.html register.html dashboard.html forgot.html reset.html account.html privacy.html
public/<tool>/index.html lesson.html lessons.js     (all 19 tools: excel word powerpoint outlook teams onenote onedrive sharepoint access project visio publisher forms powerautomate planner loop powerbi powerapps copilot)
public/assets/css/style.css
public/assets/js/         theme, lesson-extras, app, dashboard, path, lesson, ui, base + one engine file per tool family
package.json  Dockerfile  .gitignore  README.md  handoff.md
```

## Languages (how the site chooses a language)

- **English is the default and the source of every text.** Every key must exist in `public/assets/i18n/en.js`, and `server/test.js` fails if a language uses a key English lacks.
- **French is selected automatically** when the visitor's browser language is French. Other languages are used only when a translation file for them exists and the visitor's browser (or their choice) asks for it.
- **A visitor can choose a language** with the picker in the header (or on pages without a header, the slot beside the logo). The choice is saved in the browser (`wb.lang`) and overrides the browser setting. Choosing English keeps English on every page.
- **Interface text** lives in `public/assets/i18n/en.js` and `fr.js`, plus `words.js` (one shared key per simulator label). Simulators translate through `I18N.t` and the shared translator in `ui.js`.
- **Lesson text** lives in `public/assets/lessons-fr/<tool>.fr.js` and is applied by `public/assets/js/lesson-fr.js`. Only wording changes. Checks, setups, step targets and quiz answers always come from the English lesson, and the node suite fails if a translation changes the number of steps or quiz options.
- **Status:** French is complete for the interface of every simulator and for the lesson text of Excel, Word and PowerPoint. The lesson text for the other sixteen tools is still English and falls back to English automatically. Terminology and shortcuts need a native reader who uses each tool.

## Suspended and banned accounts (learner sign-in)

- When the admin app suspends or bans an account, Supabase refuses its sign-in. The learner sign-in page then shows
  "This account cannot sign in right now. Contact the site administrator." (translated in French).
- The page matches Supabase's error code `user_banned`, or the word "banned" in its message. **Supabase's exact
  wording for banned accounts has not been confirmed against the live project.** Before release, sign in with a
  suspended test account on the real site. If the page shows "Email or password is incorrect" instead, add the
  code Supabase returns to `friendly()` in `public/assets/js/app.js`.
- The message does not say whether the account is suspended or banned, because the learner page cannot read the
  administrator's reason.
- Test: `tests/browser/banned_message.py` (against the mock; emails starting with `banned` are treated as banned).
