/**
 * JW Lighthomes – website lead relay (Google Apps Script web app)
 *
 * Website intake form  ->  this script  ->  Slack #jw-leads  +  "JW Lighthomes Leads" Google Sheet
 *
 * Setup (one time):
 *  1. Project Settings > Script properties:
 *       SLACK_WEBHOOK_URL = https://hooks.slack.com/services/...   (incoming webhook for #jw-leads)
 *       SHEET_ID          = (optional) id of an existing sheet; created automatically if blank
 *  2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *  3. Put the /exec URL in the site's VITE_FORM_ENDPOINT.
 *
 * The site must POST with Content-Type text/plain (body is still JSON). Apps Script
 * can't answer CORS preflight requests, and text/plain avoids the preflight.
 */

var FIELDS = ['submittedAt', 'code', 'name', 'phone', 'email', 'contactPref', 'address', 'city',
  'state', 'zip', 'county', 'apn', 'acres', 'propertyType', 'matchedMailer', 'edited', 'notes', 'source'];

function doPost(e) {
  try {
    var lead = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot + minimum fields: silently accept junk so bots learn nothing.
    if (lead.website || lead.hp) return json_({ ok: true });
    if (!clean_(lead.name) || !clean_(lead.phone)) return json_({ ok: false, error: 'name and phone are required' });

    // Basic flood guard: max 30 leads per 10 minutes across the whole site.
    var cache = CacheService.getScriptCache();
    var n = Number(cache.get('rate') || 0);
    if (n > 30) return json_({ ok: false, error: 'busy, please call us' });
    cache.put('rate', String(n + 1), 600);

    lead.submittedAt = lead.submittedAt || new Date().toISOString();
    logToSheet_(lead);
    postToSlack_(lead);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server error' });
  }
}

function doGet() {
  return json_({ ok: true, service: 'jw-lighthomes-lead-relay' });
}

function postToSlack_(lead) {
  var url = PropertiesService.getScriptProperties().getProperty('SLACK_WEBHOOK_URL');
  if (!url) throw new Error('SLACK_WEBHOOK_URL not set');

  var place = [clean_(lead.address), [clean_(lead.city), clean_(lead.state)].filter(String).join(', '), clean_(lead.zip)]
    .filter(String).join(' ');
  var digits = String(lead.phone || '').replace(/\D/g, '');
  var phoneLink = digits ? '<tel:+1' + digits.slice(-10) + '|' + clean_(lead.phone) + '>' : clean_(lead.phone);

  var facts = [
    ['Name', clean_(lead.name)],
    ['Phone', phoneLink],
    ['Email', clean_(lead.email)],
    ['Prefers', clean_(lead.contactPref)],
    ['Mailer code', clean_(lead.code)],
    ['Property', clean_(lead.propertyType)],
    ['County', clean_(lead.county)],
    ['APN', clean_(lead.apn)],
    ['Acres', clean_(lead.acres)]
  ].filter(function (f) { return f[1]; });

  var blocks = [
    { type: 'header', text: { type: 'plain_text', text: '🏡 New lead: ' + (place || clean_(lead.name)).slice(0, 140) } },
    { type: 'section', fields: facts.slice(0, 10).map(function (f) { return { type: 'mrkdwn', text: '*' + f[0] + '*\n' + f[1] }; }) }
  ];
  if (clean_(lead.notes)) blocks.push({ type: 'section', text: { type: 'mrkdwn', text: '*Notes*\n' + clean_(lead.notes).slice(0, 2500) } });
  var ctx = [];
  if (lead.code) ctx.push(lead.matchedMailer ? 'Matched mailer ✅' : 'Code not found in mailer list ⚠️');
  if (lead.edited) ctx.push('Owner edited the property details');
  ctx.push('Source: ' + (clean_(lead.source) || 'website'));
  blocks.push({ type: 'context', elements: [{ type: 'mrkdwn', text: ctx.join(' · ') }] });

  var res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ text: 'New lead: ' + clean_(lead.name) + ' ' + clean_(lead.phone), blocks: blocks }),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) throw new Error('Slack ' + res.getResponseCode() + ': ' + res.getContentText());
}

function logToSheet_(lead) {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss;
  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create('JW Lighthomes Leads');
    props.setProperty('SHEET_ID', ss.getId());
  }
  var sh = ss.getSheets()[0];
  if (sh.getLastRow() === 0) { sh.appendRow(FIELDS); sh.setFrozenRows(1); }
  // Prefix with ' so a value starting with = + - @ is never read as a formula.
  sh.appendRow(FIELDS.map(function (k) { var v = lead[k] == null ? '' : String(lead[k]); return /^[=+\-@]/.test(v) ? "'" + v : v; }));
}

// Slack mrkdwn escaping + trim.
function clean_(v) {
  return String(v == null ? '' : v).trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to send a sample lead to Slack and the sheet. */
function testLead() {
  var out = doPost({ postData: { contents: JSON.stringify({
    code: 'JW-10001', name: 'Test Lead', phone: '(561) 555-0100', email: 'test@example.com',
    address: '123 Example Way', city: 'Marco Island', state: 'FL', zip: '34145', propertyType: 'Vacant lot',
    matchedMailer: true, notes: 'This is a test lead from the setup. Ignore.', source: 'setup-test'
  }) } });
  Logger.log(out.getContent());
}
