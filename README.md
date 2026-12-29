# PMying

**Know which project needs you today.**

PMying is a dashboard for people who manage several projects at once. It puts them in order of urgency, says why, and keeps a diary of what happened in each one. It is one HTML file: no installation, no account, no subscription.

It does not replace the project manager. The app does the sums, the person decides.

## What it does

- **Urgency.** Projects are grouped as "Act now", "Watch" and "On track", always with the reason.
- **Forecast.** Work used ÷ percentage of work done = expected total. With 15 days used and the work at 50%, the project will take 30. You choose hours or working days for each project.
- **Gantt.** One row for each milestone, with its date and its deliverables.
- **Change requests.** Compare up to three options by cost, budget and delivery date, record the decision and its reason, and get a draft message for the client.
- **Scope.** What is in and out of scope appears next to every request. The work given away for free is added up.
- **Diary.** Your notes, plus moved deadlines, decisions, risks and changes of state, which are added automatically.
- **Weekly report.** Ready to copy, print or save as PDF.
- **Backups.** The last 20 versions are kept automatically in the browser, and you can download a file, with an optional password.

The app opens in English and is also available in Italian.

## How to open it

Download `index.html` and open it in a browser. It starts with invented sample projects, which you can edit or delete.

To update, download a backup first, then replace the file.

## Where the data stays

- Everything stays in the browser you are using. Nothing is sent anywhere, and other people who open the file see only the samples.
- Clearing the browser data deletes the projects and the automatic backups, so download a backup now and then.
- A backup without a password can be read by anyone who has the file. With a password it is encrypted (AES-256), and a forgotten password cannot be recovered.

## Optional: Jira, ClickUp and Confluence

A second version runs in your own Google account with Google Apps Script. It reads hours, statuses and dates from Jira and ClickUp without changing them, and keeps the report up to date on one Confluence page. The data is kept in your Google Drive. Setup steps, in Italian: [connected/SETUP.md](connected/SETUP.md).

## Limits

- One person at a time: there are no shared accounts, task assignments or notifications.
- The forecast assumes that the rest of the work goes like the part already done. Below 10% of progress it is only a rough guide.
- The connected version has been tested with simulated services only, not with real accounts.
- Not tested yet on a real iPhone. It needs a recent browser (Safari 16 or later).

## Tests

With Node.js:

```
node --test test/logic.test.js test/connected.test.js test/debug.test.js
```

The browser tests also need [Playwright](https://playwright.dev):

```
node test/browser.test.js
node test/debug.browser.js
```

## Files

| File | What it is |
|---|---|
| `index.html` | The app |
| `GUIDA.md` | Guide to the app and the reasoning behind it, in Italian |
| `CHANGELOG.md` | What changed in each version |
| `connected/` | The version linked to Jira, ClickUp and Confluence |
| `test/` | Automatic tests |

The fonts inside the app, Schibsted Grotesk and Archivo, are under the SIL Open Font License.
