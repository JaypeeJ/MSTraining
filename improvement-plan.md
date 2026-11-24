# Improvement plan

Where things stand: 19 tools, 84 lessons, accounts and progress saving (local SQLite or Supabase), speed runs, a smarter dashboard, and a portfolio landing page. Excel (14), Word (9), PowerPoint (9) and Outlook (7) have been deepened; the other 15 tools have 3 lessons each. The multi-skill challenge mode is **pinned** (see Milestone 6).

Sizes below (S, M, L) are my rough estimates of relative effort, not time promises.

## Decisions made by the owner
1. **Learners:** anyone who wants to learn Microsoft tools.
2. **Cost:** always free, no ads (so Vercel's free plan fits, and there are no payment or advertising pages to build).
3. **Language:** the site should be available in every language (see Milestone 10).
4. **Certificate:** awarded upon completion of everything (see Milestone 11).
5. **Current priority:** improve the lessons and the appearance first, starting with work that needs nothing from the owner.

## Milestone 1: Prove it works for real (do first, size S)
The cloud mode has only been tested against a simulation.
- Follow `SETUP-SUPABASE.md` end to end on the real Supabase and Vercel, using the first-deploy checklist. Fix every difference between the real service and the mock, then update `tests/mock-supabase.js` to match what was learned.
- Connect real email sending (SMTP), confirm confirmation and reset emails arrive.
- Confirm the daily keep-alive job really prevents pausing; check the project after a quiet week.
- Fill in the privacy notice contact address.
- **Done when:** a stranger can register, confirm by email, finish a lesson, log in on another device, and delete their account.

## Milestone 2: Trust and safety (size M)
- **Score integrity:** today scores are computed in the browser. Add plausibility rules in the database function (minimum time per stage, maximum saves per lesson per day), and decide whether certificates are offered at all.
- **Security review:** second-account data-isolation test on the live project, password rules, review of what is logged, dependency check (the project has none).
- **Data rights:** export my data (download as a file), in addition to the delete button that exists.
- **Legal pages:** terms of use, a short cookie/storage statement, a clear "not affiliated with Microsoft" line on every page footer.
- **Done when:** a checklist signed off by a second reviewer, and the tests prove one user cannot read or write another user's data.

## Milestone 3: Everyone can use it (size M)
- **Accessibility to WCAG 2.2 AA:** keyboard-only use of the dashboard, lesson pages and every simulator; visible focus; labels for every control; colour contrast; screen-reader announcements for results and warnings; reduced-motion support. Add automated accessibility checks (axe) to the browser tests, then do manual passes with a screen reader.
- **Touch and small screens:** every drag action needs a button or keyboard alternative (Visio, Publisher, OneDrive, PowerPoint ordering already have partial ones). Test at phone width and fix layout problems (the simulators are wide).
- **Guest mode:** let visitors try a lesson without an account, saving progress only in the browser, with "create an account to keep your progress". This is the single biggest portfolio improvement, because reviewers can try it in seconds.
- **Done when:** the three flows (register, do a lesson, speed run) work with keyboard only and on a phone, and the automated checks report no serious issues.

## Milestone 4: Better learning (size M to L)
1. **Skill tags:** tag each lesson with the skills it trains (for example references, shortcuts, structure, logic, collaboration), so progress can be shown by skill and not only by tool.
2. **Spaced review:** use the attempts already stored to bring back weak or old lessons after 1, 3, 7 and 14 days, with a daily five-minute "practice" button.
3. **Randomized practice data:** generate fresh numbers and names for unguided tasks and speed runs so learners cannot just memorize the answer. Needs `check` functions that work on any data.
4. **Better feedback:** when a check fails, say which sub-goal is missing; add a "show me" replay of the efficient solution (a list of the exact clicks and keys); record which warnings each learner triggers most.
5. **Learning paths and progress pages:** role-based paths (for example office basics, data analysis with Excel plus Power BI plus Access, project coordination with Project plus Planner plus Teams), a progress page per tool, streaks and goals.
6. **Badges or certificates** (only if the owner decides yes): completion badges per tool, with a verification code that can be checked on the site.
- **Done when:** a learner who returns after a week is shown specific lessons to revisit and a path to follow.

## Milestone 5: Deeper content for the other 15 tools (size L, ongoing)
Target roughly 6 to 9 lessons for each major tool. Candidate topics, in priority order:
- **Excel (further):** named ranges, tables, text and date functions, IFERROR, SUMIFS, INDEX/MATCH, data validation, multiple sheets, freeze panes, Paste Special.
- **Word (further):** track changes, custom styles, mail merge, section breaks, accessibility checker.
- **PowerPoint (further):** SmartArt, shape alignment, Morph, accessibility checker, handout and export.
- **Outlook (further):** categories, quick steps, out-of-office, delegate access, shared calendars.
- **Teams:** meetings, chat versus channel, files tab, notifications, scheduled messages.
- **OneNote, OneDrive, SharePoint:** sync and offline, co-authoring, sharing links versus permissions, retention, site pages, lists.
- **Access:** joins in queries, forms, reports, input masks, validation rules.
- **Project:** resources and overallocation, baselines, constraints, summary tasks.
- **Visio, Publisher:** swimlane diagrams, shape data; pictures, templates, print and export.
- **Forms, Planner, Loop:** branching, quiz mode; labels and charts; workspaces and pages.
- **Power Automate, Power Apps, Power BI:** approvals, loops, error handling; galleries, collections, Patch; relationships, more DAX, filters, drill-through.
- **Copilot:** scenario prompts per app, checking and correcting answers, safe use of sensitive data. Keep the assistant clearly labelled as a practice tool.
- **Method for every new lesson:** why, quiz, guided, unguided with different data, a warning for the most likely wrong approach, a "real app" note, headless tests and a browser test (the existing pattern).
- **Needed first:** a lesson validator that checks the rules automatically (check fails on the untouched setup, `par` matches the engine's step count, unguided data differs from guided, shortcut claims have a verified source).

## Milestone 6: Multi-skill challenges (pinned, size L)
Currently a speed run repeats a single task. The pinned feature is scenario tasks that combine several skills inside one tool, for example in Excel: clean a list, look up prices, summarize with a PivotTable, chart the result.
- Define challenges as a list of sub-goals, each with its own check, so learners get partial credit and a breakdown of what they missed.
- Timer, hints that cost points, and a scoring rubric (correctness first, then steps and time).
- A first set for Excel, Word and Outlook, reusing the engines, then extend.
- **Done when:** a learner can finish a ten-minute realistic scenario and see exactly which skills held up and which did not.

## Milestone 7: Simulator fidelity (size L, pick by learner feedback)
- Right-click menus, a "Tell me what you want to do" search box, a shortcut cheat-sheet overlay.
- Undo and redo in every simulator (only Excel and Word have it now).
- More realistic error messages and edge cases, copied from the real apps.
- Excel: tables, multiple sheets, freeze panes, more functions. Word: track changes. PowerPoint: inserting shapes and SmartArt.
- **Refactor:** the simulators duplicate ribbon, dialog and step-count code. Move the shared parts into one module, load each tool's code only when its page opens, and document the engine interface so new tools are quicker to build.

## Milestone 8: Quality and operations (size M, start early and keep running)
- **Automated checks on every change** (GitHub Actions): node tests, the browser suites, accessibility checks, and screenshot comparisons to catch layout breakage like the ones found by hand during this project.
- **Cross-browser runs:** Firefox and Safari engines, not only Chromium.
- **Error reporting:** capture client-side JavaScript errors and failed saves in a table, so problems are found before a learner emails you.
- **Privacy-friendly learning analytics:** completion funnel, where learners drop off, time per stage and the checks most often failed, and a small admin view. This shows which lessons are unclear.
- **"Report a problem" button** on every lesson, saved with the lesson id.
- **Backups:** scheduled export of the database; a documented restore.
- Keep `handoff.md` current after every milestone.

## Milestone 9: Portfolio and launch polish (size S to M)
- A short case study page: the goal, the architecture (static site plus Supabase with Row Level Security), the testing approach (simulated backend, real-browser tests), and what you would do next.
- A short screen recording of one lesson, and a custom domain.
- Social sharing image, favicon, and a link to the public code repository.
- Lighthouse scores for performance, accessibility and best practices, and a short list of known limits (honesty builds trust).
- Optional later: installable offline app (PWA), a second interface language.

## Milestone 10: Every language (size L, ongoing)
"Every language" is a very large promise, so the plan is to make the whole site translatable and add languages in waves, each reviewed by a fluent speaker.
- **Framework first:** move all interface text (buttons, messages, labels) into language files with a small `t()` helper; a language picker that remembers the choice; the page `lang` attribute and right-to-left layout (Arabic, Hebrew, Persian, Urdu); fall back to English for anything not yet translated.
- **Lesson content:** the explanation, quiz, tasks, learning aids and "real app" notes move into the same language files. The lessons' `check` logic stays language-independent.
- **The real apps are localized too:** menu names, ribbon labels and even Excel function names differ by language (and the list separator can be a semicolon instead of a comma). Simulator labels and Excel function names need a per-language map taken from Microsoft's published terminology, otherwise learners would practise names that do not exist in their copy of the app.
- **Process:** machine-translated first draft, then native-speaker review; a coverage report showing the percentage translated per language; fonts that cover each script; dates and numbers formatted by the browser's own locale tools.
- **Pilot first:** choose three languages with the owner (one close to English, one right-to-left, one with a non-Latin script) and finish them completely before adding more.
- **Done when:** a learner can complete a whole tool in a pilot language with no English visible, and a missing translation never breaks a page.

## Milestone 11: Completion certificate (size M)
- **Rule:** the certificate unlocks when every lesson's three required stages are complete (84 lessons, 252 steps today; speed runs stay optional). Optional extra: a "with distinction" mark for a high average score, to be decided.
- **Content:** the learner's name (editable on the account page), the date, what was completed, and a unique verification code. No Microsoft logos, and a plain statement that it certifies practice on this site and is not an official Microsoft credential.
- **Verification:** a public page where anyone can enter the code and see the name, date and "valid", and nothing else (no email address).
- **How it works:** a `certificates` table; a server-side function (SQLite locally, a protected database function in Supabase) that re-checks the learner's saved progress before issuing; a print-friendly certificate page that can be saved as a PDF; the text appears in the learner's chosen language.
- **Honest limits:** progress is submitted by the browser, so a determined person could fake it. Add plausibility rules (minimum time per stage, save-rate limits) and be clear about what the certificate means.
- **Done when:** finishing everything unlocks the certificate, the verify page works, and tests cover eligibility, duplicate issuing and tampering attempts.

## Suggested order
1. **Now (no owner input needed): lessons and appearance polish.** Done so far: goals, key ideas and common mistakes on every lesson, a light and dark theme, a categorized dashboard, keyboard skip link and colour-contrast checks. Next in this stream: more lessons for the 15 tools that still have three each (Milestone 5).
2. Milestone 10's framework and three pilot languages, then Milestone 11 (the certificate), since both were requested.
3. Milestone 1 (prove the deployment) as soon as the owner can run the real Supabase and Vercel setup, then guest mode.
4. Milestone 8's automated checks, Milestone 3 accessibility and mobile, and Milestone 2 trust and safety before inviting the public.
5. Milestone 4 learning quality alongside Milestone 5 content, one tool at a time.
6. Milestone 6 challenges when the content base is wide enough, then Milestones 7 and 9 as time allows.

## Risks to keep in mind
- **Content accuracy:** shortcuts and menu names in lessons were written from knowledge and need review by someone who uses the real tools. Wrong guidance is worse than none.
- **Free-tier limits:** Supabase pauses idle free projects and limits email; Vercel's free plan is non-commercial. Plan a paid step if the site grows.
- **Trademark:** keep the disclaimer and never use Microsoft logos or assets.
- **Scale of content:** 15 tools to deepen is a large amount of lessons. The validator and lesson template are what keep quality consistent.
- **Accessibility is not optional** if the site is used by schools or companies, and it is easier to build in than to retrofit.
