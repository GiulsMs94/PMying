# PMying

**Know which project needs you today.**

**[Try it in your browser](https://giulsms94.github.io/PMying/)**, with invented sample projects.

PMying is a dashboard for people who manage several projects at once. It puts them in order of urgency, says why, and keeps a diary of what happened in each one. It is one HTML file: no installation, no account, no subscription.

It does not replace the project manager. The app does the sums, the person decides.

> **This is a prototype.** It is a personal project that shows an idea, not a finished product. Use it at your own risk: see [Disclaimer](#disclaimer).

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

## Usage

1. [Open the app](https://giulsms94.github.io/PMying/), or download `index.html` and open it in a browser. The two do not share data: to move it, use a backup. The app starts with invented sample projects, which you can edit or delete.
2. Press "Add project", at the bottom right. Write the name, the budget, the work used and the percentage of work done, then confirm.
3. Open the project and add its milestones, deliverables, risks and scope.
4. Keep the numbers and the diary up to date. The first page shows where to start each day.
5. When a client asks for a change, evaluate it in "Change requests". When you need to tell others how things stand, use "Weekly report".
6. Download a backup now and then from "Backups". The page online updates by itself; if you use the file, download a backup before you replace it.

To show the app without showing your projects, open it in a private window: it starts again from the samples.

A longer guide, in Italian: [GUIDA.md](GUIDA.md).

## Optional: Jira, ClickUp and Confluence

A second version runs in your own Google account with Google Apps Script. It reads hours, statuses and dates from Jira and ClickUp without changing them, and keeps the report up to date on one Confluence page. The data is kept in your Google Drive. Setup steps, in Italian: [connected/SETUP.md](connected/SETUP.md).

## Privacy

**The normal version (online or `index.html`)**

- Projects, notes and automatic backups are saved in the storage of the browser you are using. They are not encrypted there: anyone who can use that browser can read them.
- Once it is open, the app sends nothing over the network. A rule inside the page blocks connections to other sites. There are no cookies, analytics, ads or accounts.
- The page online is hosted by GitHub Pages. What you write does not reach GitHub, but GitHub [records the IP address of visitors](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) for security. Other pages under giulsms94.github.io share the same browser storage and could technically read it, so for confidential data use the downloaded file.
- Clearing the browser data deletes the projects and the automatic backups.
- A downloaded backup can be read by anyone who has the file, unless you give it a password. With a password it is encrypted (AES-256). The password is not saved anywhere, and a forgotten one cannot be recovered.

**The connected version (`connected/`)**

- It runs in your own Google account. Projects and up to 200 backups are kept in a folder of your Google Drive, not encrypted by the app.
- Google asks for permission to the whole Drive. The code only uses the folder it creates, "Project dashboard".
- It contacts only the services you set up: Jira and ClickUp to read, Confluence to write one page. The access keys stay in the properties of your Google script, never in the page. With the settings in this repository, only you can open the page.
- Anyone who can open that Confluence page sees the report: project names, figures, deadlines, risks, pending requests and the notes you chose to include.
- Google, Atlassian and ClickUp handle the data under their own terms.

**What reaches other people**

The diary, the project description, the scope and the reasons for your decisions never go into the client message. The report and Confluence get only the diary notes you tick.

Before you enter a client's data, check what your agreement with them allows.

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
| `FONTS-LICENSE.txt` | Licence of the fonts inside the app |

## Rights

© 2026 Giulia Gurnari. All rights reserved.

The code, texts and design are not under an open licence. You may not copy, change, distribute or use them in other products without written permission. If this repository is public, GitHub's terms still let other users view and fork it on GitHub.

The projects you enter and the reports you make with the app are yours.

The fonts Schibsted Grotesk and Archivo belong to their authors and are under the SIL Open Font License 1.1. These rights do not limit that licence. Its text is in [FONTS-LICENSE.txt](FONTS-LICENSE.txt) and must go with every copy of the fonts.

Jira, Confluence, ClickUp and Google are trademarks of their owners. PMying is not connected with them.

## Disclaimer

PMying is a prototype. It is provided "as is", without warranties of any kind, and it may contain errors, change or stop working. No support or updates are promised.

To the extent allowed by law, the author accepts no liability for damage or loss that comes from using it, or from not being able to use it. This includes lost data, wrong forecasts, missed deadlines, costs, and decisions made with its results.

You are responsible for checking the numbers, keeping backups and having the right to enter the data you use.
