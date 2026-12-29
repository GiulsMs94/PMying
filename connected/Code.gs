/**
 * Connected version of the project dashboard, for Google Apps Script.
 * Reads Jira and ClickUp, never writes to them. Writes one Confluence page and your Google Drive folder.
 *
 * Keys go in Project Settings > Script properties, never in this file:
 *   JIRA_SITE        https://yourname.atlassian.net
 *   JIRA_EMAIL       the email of your Atlassian account
 *   JIRA_TOKEN       an Atlassian API token (also used for Confluence)
 *   CLICKUP_TOKEN    a ClickUp personal token
 *   CONFLUENCE_PAGE  the number of an empty Confluence page
 * Fill in only the tools you use, then run setup once.
 */
const FOLDER = 'Project dashboard', FILE = 'dashboard.json', BACKUPS_KEPT = 200, MINUTES = 15;

/* ---------- run once ---------- */
function setup() {
  folder_();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'sync').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sync').timeBased().everyMinutes(MINUTES).create();
  sync();
}

/* ---------- the page ---------- */
function doGet() {
  // Google applies its own security policy to the page, so the public one is taken out.
  const html = page_().replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
  return HtmlService.createHtmlOutput(html).setTitle('PMying').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function page_() { return HtmlService.createHtmlOutputFromFile('index').getContent(); }

/* The rules are read from the page itself, so page and sync can never disagree. */
let rules_;
function rules() {
  if (!rules_) {
    const code = page_().match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
    rules_ = new Function(code + '\nreturn { normalise, applySync, keepSynced, confluenceHtml, validDay, MARK };')();
  }
  return rules_;
}

/* ---------- called by the page ---------- */
function loadState() {
  const d = read_();
  return JSON.stringify({ state: d.state, rev: d.rev, pageRev: d.pageRev, server: d.server });
}
function saveState(text, basePageRev) {
  return locked_(() => {
    const incoming = rules().normalise(JSON.parse(text));
    if (!incoming) throw new Error('Not a dashboard');
    const d = read_();
    if (d.pageRev !== basePageRev) {        // another device saved first: keep both versions
      backup_(incoming, 'other-device');
      return JSON.stringify({ conflict: true, state: d.state, rev: d.rev, pageRev: d.pageRev, server: d.server });
    }
    d.pageRev++;
    write_(d, rules().keepSynced(incoming, d.state));
    return JSON.stringify({ pageRev: d.pageRev });
  });
}
function syncNow() { sync(); }
function listBackups() {
  return JSON.stringify(backupFiles_().map(f => ({ id: f.getId(), at: f.getDateCreated().getTime() })));
}
function readBackup(id) {
  const f = backupFiles_().find(x => x.getId() === id);
  if (!f) throw new Error('Unknown backup');
  return f.getBlob().getDataAsString();
}

/* ---------- every 15 minutes ---------- */
function sync() {
  // The slow part, reading the tools, runs without the lock so the page can still save.
  const links = read_().state.projects.filter(p => p.link && !p.closed).map(p => ({ id: p.id, type: p.link.type, key: p.link.key }));
  const results = links.map(l => {
    try { return { l, tasks: l.type === 'jira' ? jira_(l.key) : clickup_(l.key) }; } catch (e) { return { l, error: e.message }; }
  });
  const d = locked_(() => {
    const d = read_(), next = JSON.parse(JSON.stringify(d.state));
    results.forEach(({ l, tasks, error }) => {
      const p = next.projects.find(x => x.id === l.id);
      if (!p || !p.link || p.link.type !== l.type || p.link.key !== l.key) return;   // changed meanwhile
      if (error) p.link.error = error;
      else rules().applySync(p, tasks, new Date().toISOString());
    });
    d.server = { at: Date.now(), message: '' };
    write_(d, rules().normalise(next));
    return d;
  });
  const message = confluence_(d.state);
  if (message) locked_(() => { const x = read_(); x.server.message = message; write_(x, x.state); });
}

/* ---------- Jira, ClickUp, Confluence ---------- */
function prop_(name) { return (PropertiesService.getScriptProperties().getProperty(name) || '').trim(); }
function need_(name) { const v = prop_(name); if (!v) throw new Error('the script property ' + name + ' is missing'); return v; }

function fetch_(tool, url, headers, put) {
  const options = { headers: Object.assign({ Accept: 'application/json' }, headers), muteHttpExceptions: true, followRedirects: false };
  if (put) Object.assign(options, { method: 'put', contentType: 'application/json', payload: JSON.stringify(put) });
  const res = UrlFetchApp.fetch(url, options), code = res.getResponseCode();
  if (code === 401 || code === 403) throw new Error(tool + ' refused the access key (' + code + ')');
  if (code === 404) throw new Error(tool + ' did not find it (404)');
  if (code === 429) throw new Error(tool + ' asked to slow down (429)');
  if (code < 200 || code > 299) throw new Error(tool + ' answered with error ' + code);
  return JSON.parse(res.getContentText());
}
function atlassian_() {
  const site = need_('JIRA_SITE').replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9-]+\.atlassian\.net$/i.test(site)) throw new Error('JIRA_SITE must look like https://yourname.atlassian.net');
  return { site, headers: { Authorization: 'Basic ' + Utilities.base64Encode(need_('JIRA_EMAIL') + ':' + need_('JIRA_TOKEN')) } };
}
const hours_ = (n, perHour) => Math.round((Number(n) || 0) / perHour * 100) / 100;

function jira_(key) {
  const { site, headers } = atlassian_();
  const start = (fetch_('Jira', site + '/rest/api/3/field', headers).find(f => f.name === 'Start date') || {}).id;
  const fields = ['summary', 'status', 'duedate', 'timeoriginalestimate', 'timespent'].concat(start || []).join(',');
  const out = []; let token = '';
  for (let i = 0; i < 20; i++) {
    const res = fetch_('Jira', site + '/rest/api/3/search/jql?maxResults=100&fields=' + fields + '&jql=' + encodeURIComponent('project = "' + key + '" ORDER BY created ASC') + (token ? '&nextPageToken=' + encodeURIComponent(token) : ''), headers);
    res.issues.forEach(({ key, fields: f }) => out.push({
      key, name: f.summary || key, start: day_(start && f[start]), date: day_(f.duedate),
      done: !!f.status && !!f.status.statusCategory && f.status.statusCategory.key === 'done',
      est: hours_(f.timeoriginalestimate, 3600), spent: hours_(f.timespent, 3600), url: site + '/browse/' + key
    }));
    if (!res.nextPageToken || res.isLast) return out;
    token = res.nextPageToken;
  }
  throw new Error('Jira has more than 2,000 work items in this project');
}
function clickup_(list) {
  const headers = { Authorization: need_('CLICKUP_TOKEN') }, out = [];
  for (let page = 0; page < 20; page++) {
    const res = fetch_('ClickUp', 'https://api.clickup.com/api/v2/list/' + encodeURIComponent(list) + '/task?include_closed=true&subtasks=true&page=' + page, headers);
    res.tasks.forEach(x => out.push({
      key: String(x.id), name: x.name || String(x.id), start: ms_(x.start_date), date: ms_(x.due_date),
      done: !!x.status && ['closed', 'done'].includes(x.status.type),
      est: hours_(x.time_estimate, 3600000), spent: hours_(x.time_spent, 3600000), url: x.url || ''
    }));
    if (res.last_page === true || res.tasks.length < 100) return out;
  }
  throw new Error('ClickUp has more than 2,000 tasks in this list');
}
function day_(v) { const d = String(v || '').slice(0, 10); return rules().validDay(d) ? d : ''; }
function ms_(v) { return v ? Utilities.formatDate(new Date(Number(v)), Session.getScriptTimeZone(), 'yyyy-MM-dd') : ''; }

/* Returns an error message, or nothing. Only an empty page, or one this script wrote, is ever replaced. */
function confluence_(state) {
  const id = prop_('CONFLUENCE_PAGE');
  if (!id) return '';
  try {
    if (!/^\d+$/.test(id)) throw new Error('CONFLUENCE_PAGE must be the page number');
    const html = rules().confluenceHtml(state), props = PropertiesService.getScriptProperties();
    const print = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, id + html, Utilities.Charset.UTF_8));
    if (props.getProperty('CONFLUENCE_LAST') === print) return '';
    const { site, headers } = atlassian_(), url = site + '/wiki/api/v2/pages/' + id;
    const page = fetch_('Confluence', url + '?body-format=storage', headers);
    const old = page.body && page.body.storage && page.body.storage.value;
    if (typeof old !== 'string') throw new Error('Confluence did not return the page content, so nothing was replaced');
    const ours = old.includes(rules().MARK), blank = !/<(ac|ri):|<img/.test(old) && !old.replace(/<[^>]*>|&nbsp;|\s/g, '');
    if (!ours && !blank)
      throw new Error('the Confluence page already has other content, so it was not replaced. Use an empty page');
    fetch_('Confluence', url, headers, { id, status: 'current', title: page.title, body: { representation: 'storage', value: html }, version: { number: page.version.number + 1 } });
    props.setProperty('CONFLUENCE_LAST', print);
    return '';
  } catch (e) { return 'Confluence: ' + e.message; }
}

/* ---------- Google Drive ---------- */
function locked_(work) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { return work(); } finally { lock.releaseLock(); }
}
function folder_() {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('FOLDER_ID');
  if (id) return DriveApp.getFolderById(id);
  const f = DriveApp.createFolder(FOLDER), b = f.createFolder('Backup');
  const file = f.createFile(FILE, JSON.stringify({ rev: 0, pageRev: 0, server: {}, state: { schema: 2, lang: 'en', projects: [] } }), 'application/json');
  props.setProperties({ FOLDER_ID: f.getId(), BACKUP_ID: b.getId(), FILE_ID: file.getId() });
  return f;
}
function file_() { folder_(); return DriveApp.getFileById(PropertiesService.getScriptProperties().getProperty('FILE_ID')); }
function read_() {
  const d = JSON.parse(file_().getBlob().getDataAsString());
  d.state = rules().normalise(d.state);
  if (!d.state) throw new Error('The dashboard file on Drive is damaged: restore it from the Backup folder');
  d.server = d.server || {};
  return d;
}
/* Everything except the time of the last check, which alone is not a change worth a backup. */
function content_(state) { return JSON.stringify(state, (k, v) => k === 'at' ? undefined : v); }
function write_(d, next) {
  if (content_(d.state) !== content_(next)) backup_(d.state);   // the backup is written first: if it fails, nothing changes
  d.state = next; d.rev++;
  file_().setContent(JSON.stringify(d));
}
function backupFolder_() { folder_(); return DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('BACKUP_ID')); }
function backup_(state, tag) {
  const name = 'dashboard-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH.mm.ss") + (tag ? '-' + tag : '') + '.json';
  backupFolder_().createFile(name, JSON.stringify(state), 'application/json');
  backupFiles_().slice(BACKUPS_KEPT).forEach(f => f.setTrashed(true));
}
function backupFiles_() {
  const out = [], it = backupFolder_().getFiles();
  while (it.hasNext()) out.push(it.next());
  return out.map(f => ({ f, at: f.getDateCreated().getTime(), n: f.getName() })).sort((a, b) => b.at - a.at || (a.n < b.n ? 1 : -1)).map(x => x.f);
}
