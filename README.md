# Workbench: Microsoft tools training

**Start with `handoff.md`.** The roadmap is in `improvement-plan.md`. It explains the goals, architecture, what is done, what is left, and how to continue.

Each lesson has four stages: why it works, guided practice, on your own, and an optional timed speed run. The dashboard shows where to continue and which scores are worth another try. All 19 tools are live (84 lessons): Excel, Word, PowerPoint, Outlook, Teams, OneNote, OneDrive, SharePoint, Access, Project, Visio, Publisher, Forms, Power Automate, Planner, Loop, Power BI, Power Apps, Copilot.

## Run it on your computer
1. Install Node.js 22.5 or newer (https://nodejs.org). Check with `node -v`.
2. In this folder run: `npm start`
3. Open http://localhost:3000 and create an account.

There is nothing to install with npm. The server uses only Node's built-in features.
Run `npm test` to check the server and every lesson (about 2 seconds).

## Two ways to run it

1. **Local / own server (default):** `npm start` with the built-in SQLite database. Needs a host with a persistent disk (below).
2. **Cloud: Vercel + Supabase:** Supabase provides login, email confirmation, password reset, account deletion and the database; Vercel serves the pages. No server to run and no disk to manage. Follow **`SETUP-SUPABASE.md`**. The site switches to this mode when `public/assets/js/config.js` contains your Supabase URL and anon key.

## Deploy it (option 1: own server with SQLite)
The server needs a host that runs Node and keeps a **persistent disk** (the database is a file).
Set these environment variables:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` (turns on Secure cookies and HSTS; needs HTTPS) |
| `TRUST_PROXY` | `1` when behind a host's proxy (so rate limits see real visitor IPs) |
| `DATA_DIR` | folder on the persistent disk, for example `/data` |
| `PORT` | usually set by the host |

- **Render / Railway / Fly.io:** create a Node web service, start command `npm start`,
  attach a disk mounted at `/data`, set the variables above. A `Dockerfile` is included for hosts that prefer it.
- **Back up** the file `training.db` in `DATA_DIR` regularly.
- Hosts that wipe the disk on every deploy (free tiers without a disk) will lose all users. Use a disk.

## Before going public
- You store names, emails and password hashes, so add a privacy notice and check local data-protection rules.
- Scores are calculated in the browser. That is fine for learning and progress, but not proof for certification.
- Login has no email verification or password reset yet.

## Excel depth
Excel has 14 lessons in five groups (Foundations, Speed, Logic and lookup, Organise and highlight, Summarise and present). The Excel engine supports IF/AND/OR, SUMIF/COUNTIF, VLOOKUP/XLOOKUP, sort, filter, conditional formatting, charts, PivotTables and Ctrl+Arrow navigation. Lessons can use `_rows` and `_nav: true` in their setup to get a long sheet where every move counts as a step.

## Add a lesson
Add an object to `public/<tool>/lessons.js` (excel, word or powerpoint). The lesson page, path and dashboard update by themselves.

## Add a tool
Copy a tool folder such as `public/teams/`, write a simulator class in `public/assets/js/` with `load()`, `focus()`, `steps` and `keys` (see `teams.js` and `ui.js` for a short example), register it at the bottom of your `lessons.js`, and add the tool name to `order` in `public/assets/js/dashboard.js` and its script tag in `public/dashboard.html`.

## Structure
- `server/server.js`: web server, accounts, sessions, progress API, SQLite
- `public/assets/js/`: the simulators (`sheet.js`, `word.js`, `slides.js`, `outlook.js`, `teams.js`, `onenote.js`, `files.js` for OneDrive and SharePoint) and `ui.js`, the shared app shell
- `public/<tool>/`: lesson list, lesson page and lesson content for each tool
- `public/assets/js/lesson.js`: the engine that runs every lesson and saves results
