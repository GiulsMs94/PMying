# Changelog

## 0.10.0 (2026-12-29)

### Added
- Every project on the home page has a visible "Open project", and the whole card opens it.

### Changed
- "Add project" stays at the bottom right while you scroll the home page (just "Add" on a phone). Messages with Undo open above it.

### Fixed
- Nothing in this version.

## 0.9.0 (2026-12-29)

### Added
- "New project" page: fill in the fields, then confirm with "Add project" or leave with "Cancel". A message says that the project was added, and Undo gives the form back.
- The sum behind the forecast is written out with the numbers of the project, also while you fill in a new one.

### Changed
- Projects estimated in working days now show everything in days: forecast, drawing, change requests, absorbed work, diary and weekly report. Hours stay under each field as a reference. Saved data does not change.
- A project joins the list only after it is confirmed. Before, it was added as soon as you pressed the button.
- Texts that said "hours" for every project now say "work" or "budget".

### Fixed
- The Undo button no longer breaks onto two lines on a phone.

## 0.8.0 (2026-12-29)

### Added
- Deliverables for every milestone, each with its own tick. Press Enter to write the next one.
- A deliverable that becomes ready is written in the diary, and the report says how many are ready for the next milestone.
- A note when a milestone is marked as reached but some deliverables are not ready.

### Changed
- New Gantt: one row for each milestone, always visible, with its name, date and days left. The bar is the work that leads to it and fills up as deliverables become ready. The deliverables of the next milestone are open.
- Stronger colours, larger diamonds, and the dates stay in view while you scroll.
- "Tasks and deadlines" is now "Milestones". Existing entries are kept. Tasks from Jira and ClickUp have their own list in the Gantt.

### Fixed
- Nothing in this version.

## 0.7.0 (2026-12-29)

### Added
- Optional password for downloaded backups. The file is encrypted in the browser (AES-256) and is checked once before it is saved. The password is never stored: a forgotten one cannot be recovered.
- Loading a protected backup asks for its password. A wrong password changes nothing.
- GUIDA.md: a short guide in Italian to what PMying does, what stays with the project manager, and privacy.

### Changed
- The Backups page has separate parts for downloading and loading a copy.
- Backups without a password, and all older ones, open as before. Automatic backups in the browser are not encrypted.

### Fixed
- Changing "Why I chose this" after a decision no longer causes a hidden error. The text was saved correctly.

## 0.6.0 (2026-12-29)

### Added
- Diary for every project: your notes (note, decision, blocker, agreement) and the facts the app sees by itself, such as moved deadlines, change requests with their reason, risks, budget and changes of state. A note can be shown in the report if you tick it.
- "Why I chose this" on every change request, before or after the decision. It appears in the project's list and stays out of the client message.
- Budget, work used and change request estimates can be written in working days as well as hours, project by project. A day counts 8 hours unless you change it, and the hours are shown under each field.
- Agreed scope for each project: a short description, the features in scope and what is out of scope. The two lists appear next to every change request.
- "Absorbed so far": the hours given away with requests the client does not pay for, also as a share of the initial budget.
- Privacy note under the diary. Diary, description, scope and reasons never go into the client message, and reach the report and Confluence only for the notes you tick. A test checks it.

### Changed
- "Extra days needed" is now "Delivery moves by (days)", so it is not mistaken for the estimate.
- The explanation of the rules says that the decision stays with the project manager.
- The page about data says that backups can be read by anyone who has the file.
- Everything is still saved and counted in hours, so existing data and backups keep working.

### Fixed
- Nothing in this version.

## 0.5.0 (2026-12-29)

### Added
- Tagline under the name: "Know which project needs you today", also in Italian.

### Changed
- The app is now called PMying, in both languages.
- Downloaded backups are named pmying-DATE.json. Saved data and older backups keep working.

### Fixed
- On very narrow phones the menu words no longer break in the middle.

## 0.4.0 (2026-12-29)

### Added
- Opening block: the most urgent project fills the top of the page, with its reason in large letters.
- Circles that show the hours: used, budget and forecast. Their areas follow the numbers, so a forecast above the budget spills out of it. On the project page they change while you type.
- A round full stop after each project name, in the colour of its state.
- Wide font for titles, built into the file (Archivo, open licence).
- Short opening animation, once per visit. It is skipped when the device asks for less motion.

### Changed
- New look: very large titles in light and bold, one dark green block, rounder shapes and far fewer lines.
- Projects no longer look all the same: the more a project needs you, the more room it gets.
- Report puts project names on the left and details on the right on a computer.
- Long names use smaller letters.

### Fixed
- Nothing in this version.

## 0.3.1 (2026-12-29)

### Added
- Edge-case tests: random data, a random user, damaged files, time zones, long names and service failures.

### Changed
- Calmer palette: neutral greys, one blue for actions, red and amber only where something needs attention.
- Smaller titles and lighter lines.

### Fixed
- 1,200 in English and 1.200 in Italian now mean one thousand two hundred, not 1.2.
- Undo is no longer offered after another edit, because it would have deleted that edit.
- A year still being typed is not saved as a date. A wrong date is explained and the previous one comes back.
- Client message: without an hourly rate it says "to be confirmed" instead of showing internal hours, and it never proposes dates in the past.
- Extra days on an overdue delivery count from today.
- A backup from the connected version can be disconnected and edited in the normal version.
- Names are limited to 300 characters while typing, not cut at the next opening.
- Changing language does not use up a backup.
- Very long names, tablet widths and text at 200% stay inside the page.
- "1 hour" is singular everywhere, and very long time scales keep few labels.

## 0.3.0 (2026-12-29)

### Added
- Projects are grouped by urgency: Act now, Watch and On track.
- Header with the tool name and a small mark, on every page.
- Number of pending change requests next to each project in the evaluator.
- Built-in typeface (Schibsted Grotesk, SIL Open Font License), so the page looks the same on every device.

### Changed
- Phone menu fits on one line, with shorter labels.
- Tasks and risks take one row each on a computer, and less height on a phone.
- Each change request option shows its effect as a small table, with the budget result first.
- Weekly report uses labels and values instead of a bullet list. The copied text keeps the same structure.
- A new project opens on its name. In existing projects, name, client and start date are at the bottom.
- Backup buttons are only on the Backups page. The sample reload is under "Where your data is stored".
- Clearer button labels, for example "Reject request".

### Fixed
- Early forecasts are drawn as a dashed grey line, not in green even when over budget.
- Hours and Gantt bars now have enough contrast.
- Expandable sections show an arrow.
- Capital letters and full stops in the report reasons.

## 0.2.0 (2026-12-29)

### Added
- Gantt view of all projects, with progress, deadlines, late tasks and a today line. Each project opens to show its tasks.
- Automatic backup before every change, with one-click restore. The browser version keeps the last 20.
- Optional connected version for Google Apps Script: reads Jira and ClickUp every 15 minutes, never writes to them, and updates one Confluence page with the weekly report.
- In the connected version, data and the last 200 backups are kept in Google Drive. If two devices save at the same time, both versions are kept.
- Start dates for projects and tasks.
- Setup guide in `connected/SETUP.md`.

### Changed
- The tool opens in English. Italian is still available from the top right or with `?lang=it`.
- Deadlines are now called tasks, and a task can have a start date.

### Fixed
- Amounts and dates now follow the chosen language, for example €2,040 in English.

## 0.1.0 (2026-12-29)

### Added
- Project list ordered by urgency, with the reason written next to each project.
- Forecast of final hours, based on hours used and percentage of work done.
- Project sheet with hours, progress, deadlines, risks and change requests.
- Change request evaluator: compare up to three options by hours, risk margin, cost, budget forecast and delivery date.
- Ready-to-copy client message that leaves out risk margin, internal hours and budget status.
- Project update when the client chooses an option, with undo and reopen.
- Weekly report to copy, print or save as PDF.
- Italian and English interface. Add `?lang=en` or `?lang=it` to the address to choose the opening language.
- Backup download and restore. Data stays in the browser.
- Six invented sample projects.

### Changed
- Nothing: first version.

### Fixed
- Nothing: first version.
