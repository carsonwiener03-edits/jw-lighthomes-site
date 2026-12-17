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

var BRAND_ICON = 'https://raw.githubusercontent.com/carsonwiener03-edits/jw-lighthomes-site/fbe5e0d02f528ec60cea061bf57f95ec26bac31e/slack/brand/icon-512.jpg';
var LEADS_SHEET = 'https://docs.google.com/spreadsheets/d/1ZJCn24_FhpONw-ejscbn-l-W9mNVRBXkz_UyxOrKryc';

function postToSlack_(lead) {
  var url = PropertiesService.getScriptProperties().getProperty('SLACK_WEBHOOK_URL');
  if (!url) throw new Error('SLACK_WEBHOOK_URL not set');

  var street = clean_(lead.address);
  var cityLine = [[clean_(lead.city), clean_(lead.state)].filter(String).join(', '), clean_(lead.zip)].filter(String).join(' ');
  var full = [street, cityLine].filter(String).join(', ');
  var digits = String(lead.phone || '').replace(/\D/g, '').slice(-10);
  var phone = digits ? '<tel:+1' + digits + '|' + clean_(lead.phone) + '>' : clean_(lead.phone);
  var email = clean_(lead.email) ? '<mailto:' + clean_(lead.email) + '|' + clean_(lead.email) + '>' : '_not given_';
  var code = clean_(lead.code);
  var mailer = lookupMailer_(lead.code);
  var photo = lotPhoto_(full);
  var when = Utilities.formatDate(new Date(lead.submittedAt || new Date()), 'America/New_York', "EEE MMM d, h:mm a 'ET'");

  var codeLine = code
    ? (lead.matchedMailer ? '*Letter* `' + code + '`  :white_check_mark: matches our letter' : '*Letter* `' + code + '`  :warning: code not found, confirm the address')
    : '*Letter* _no code entered_';

  var fields = [
    '*Seller*\n' + (clean_(lead.name) || '_not given_'),
    '*Phone*\n' + (phone || '_not given_'),
    '*Email*\n' + email,
    '*Best way to reach*\n' + (clean_(lead.contactPref) || 'Any')
  ];
  var money = [];
  if (mailer && mailer.offer) money.push({ type: 'mrkdwn', text: '*:dollar: Our offer*\n*' + usd_(mailer.offer) + '*' + (mailer.mailed ? '  _(mailed ' + clean_(mailer.mailed) + ')_' : '') });
  else if (code) money.push({ type: 'mrkdwn', text: '*:dollar: Our offer*\n_not on the Mailers tab_' });
  if (mailer && mailer.zestimate) money.push({ type: 'mrkdwn', text: '*:house: Zestimate*\n' + usd_(mailer.zestimate) });
  if (mailer && mailer.assessed) money.push({ type: 'mrkdwn', text: '*:classical_building: Tax assessed value*\n' + usd_(mailer.assessed) });
  if (mailer && mailer.justValue) money.push({ type: 'mrkdwn', text: '*:scales: County market (just) value*\n' + usd_(mailer.justValue) });
  var prop = [clean_(lead.propertyType), clean_(lead.acres) ? clean_(lead.acres) + ' acres' : '', clean_(lead.county) ? clean_(lead.county) + ' County' : '', clean_(lead.apn) ? 'APN ' + clean_(lead.apn) : '']
    .filter(String).join('  ·  ');

  var blocks = [
    { type: 'header', text: { type: 'plain_text', text: ':house_with_garden:  New lead' + (code ? '  ·  ' + String(lead.code).slice(0, 20) : ''), emoji: true } },
    { type: 'section',
      text: { type: 'mrkdwn', text: '*' + (street || 'Address not given') + '*\n' + cityLine + (prop ? '\n' + prop : '') + '\n\n' + codeLine },
      accessory: { type: 'image', image_url: BRAND_ICON, alt_text: 'JW Lighthomes' } },
    { type: 'section', fields: fields.map(function (t) { return { type: 'mrkdwn', text: t }; }) }
  ];
  if (money.length) blocks.splice(2, 0, { type: 'section', fields: money });
  if (photo) {
    var img = { type: 'image', alt_text: 'Satellite view of ' + (street || 'the property'), title: { type: 'plain_text', text: ':satellite: ' + String(lead.address || 'Property').slice(0, 120) + (photo.outlined ? '  ·  lot outlined in yellow' : '  (satellite)'), emoji: true } };
    img.image_url = photo.url;
    blocks.push(img);
  }
  if (clean_(lead.notes)) blocks.push({ type: 'section', text: { type: 'mrkdwn', text: '*Seller notes*\n>' + clean_(lead.notes).slice(0, 2500).replace(/\n/g, '\n>') } });
  if (lead.edited && (!Array.isArray(lead.edited) || lead.edited.length)) blocks.push({ type: 'context', elements: [{ type: 'mrkdwn', text: ':pencil2: Seller edited the property details from what our letter had.' }] });

  var buttons = [];
  if (full) buttons.push({ type: 'button', text: { type: 'plain_text', text: ':round_pushpin: Map', emoji: true }, url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(String(lead.address || '') + ' ' + String(lead.city || '') + ' ' + String(lead.state || '') + ' ' + String(lead.zip || '')) });
  if (full) buttons.push({ type: 'button', text: { type: 'plain_text', text: ':moneybag: Zillow', emoji: true }, url: 'https://www.zillow.com/homes/' + encodeURIComponent(String(lead.address || '') + ', ' + String(lead.city || '') + ', ' + String(lead.state || '') + ' ' + String(lead.zip || '')) + '_rb/' });
  buttons.push({ type: 'button', text: { type: 'plain_text', text: ':bar_chart: Leads sheet', emoji: true }, url: LEADS_SHEET });
  blocks.push({ type: 'actions', elements: buttons });

  blocks.push({ type: 'context', elements: [
    { type: 'image', image_url: BRAND_ICON, alt_text: 'JW Lighthomes' },
    { type: 'mrkdwn', text: '*Next:* react :eyes: to claim  →  call within 5 min  →  log it in the thread   ·   ' + when + (clean_(lead.source) && lead.source !== 'website' ? '  ·  ' + clean_(lead.source) : '') }
  ] });
  blocks.push({ type: 'divider' });

  var msg = { text: 'New lead: ' + (full || clean_(lead.name)) + ' (' + clean_(lead.phone) + ')', blocks: blocks, unfurl_links: false, unfurl_media: false };
  var res = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', payload: JSON.stringify(msg), muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('Slack ' + res.getResponseCode() + ': ' + res.getContentText());
}

// ---- Mailers tab: our private list of letters sent (code, offer, values). Never sent to the website.
var MAILER_COLS = ['Code', 'Offer', 'Zestimate', 'Tax assessed value', 'County just value', 'Mailed', 'Address', 'City', 'State', 'Zip', 'County', 'APN', 'Acres', 'Owner', 'Notes'];

function mailersSheet_() {
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  var sh = ss.getSheetByName('Mailers');
  if (!sh) {
    sh = ss.insertSheet('Mailers');
    sh.appendRow(MAILER_COLS); sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, MAILER_COLS.length).setFontWeight('bold').setBackground('#03102a').setFontColor('#ffffff');
    sh.getRange('B:E').setNumberFormat('$#,##0');
  }
  return sh;
}

function lookupMailer_(code) {
  try {
    code = String(code || '').trim().toUpperCase();
    if (!code) return null;
    var sh = mailersSheet_();
    var hit = sh.getRange('A:A').createTextFinder(code).matchEntireCell(true).matchCase(false).findNext();
    if (!hit) return null;
    var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(function (h) { return String(h).toLowerCase(); });
    var row = sh.getRange(hit.getRow(), 1, 1, head.length).getValues()[0];
    var get = function (name) { var i = head.indexOf(name.toLowerCase()); return i < 0 ? '' : row[i]; };
    var mailed = get('Mailed');
    return { offer: get('Offer'), zestimate: get('Zestimate'), assessed: get('Tax assessed value'), justValue: get('County just value'),
      mailed: mailed instanceof Date ? Utilities.formatDate(mailed, 'America/New_York', 'MMM d, yyyy') : mailed };
  } catch (err) { console.error(err); return null; }
}

function usd_(v) {
  var n = Number(String(v).replace(/[^0-9.]/g, ''));
  return n ? '$' + Math.round(n).toLocaleString('en-US') : clean_(v);
}

// ---- Lot photo: satellite image with the county parcel outlined (Florida), uploaded to Slack.
function lotPhoto_(address) {
  try {
    var pt = locate_(address);
    if (!pt) return null;
    var plain = { url: satellite_(pt.lat, pt.lng), outlined: false };
    var ring = parcelRing_(pt.lng, pt.lat);
    if (!ring) return plain;
    var blob = outlinedImage_(ring);
    var link = blob && saveToDrive_(blob);
    return link ? { url: link, outlined: true } : plain;
  } catch (err) { console.error(err); return null; }
}

// Esri World geocoder (rooftop points), falls back to Google's built-in geocoder.
function locate_(address) {
  if (!address) return null;
  var a = String(address).replace(/&amp;/g, '&');
  try {
    var r = JSON.parse(UrlFetchApp.fetch('https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&maxLocations=1&SingleLine=' + encodeURIComponent(a), { muteHttpExceptions: true }).getContentText());
    var c = r.candidates && r.candidates[0];
    if (c && c.score >= 85) return { lat: c.location.y, lng: c.location.x };
  } catch (err) { console.error(err); }
  return geocode_(a);
}

// Florida statewide parcel polygons (FDACS / FL DOR), public. Returns the ring around the point, or null.
function parcelRing_(lng, lat) {
  try {
    var q = 'f=json&geometryType=esriGeometryPoint&inSR=4326&outSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=true&outFields=PARCEL_ID&geometry=' + lng + ',' + lat;
    var r = JSON.parse(UrlFetchApp.fetch('https://gis.fdacs.gov/mapping/rest/services/GIO_Parcels_for_OAWP_Optimized/FeatureServer/0/query?' + q, { muteHttpExceptions: true }).getContentText());
    var f = r.features && r.features[0];
    return f && f.geometry && f.geometry.rings ? f.geometry.rings : null;
  } catch (err) { console.error(err); return null; }
}

// Renders satellite + yellow parcel outline with Esri's public print service, returns a JPG blob.
function outlinedImage_(rings) {
  var xs = [], ys = [];
  rings.forEach(function (r) { r.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
  var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs), minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
  var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, k = Math.cos(cy * Math.PI / 180);
  var dLat = Math.max(0.0006, (maxY - minY) * 0.9, (maxX - minX) * k * 9 / 16 * 0.9);
  var dLng = dLat * 16 / 9 / k;
  var wm = {
    mapOptions: { extent: { xmin: cx - dLng, ymin: cy - dLat, xmax: cx + dLng, ymax: cy + dLat, spatialReference: { wkid: 4326 } } },
    operationalLayers: [
      { id: 'sat', url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer', layerType: 'ArcGISTiledMapServiceLayer' },
      { id: 'lot', featureCollection: { layers: [{ layerDefinition: { name: 'lot', geometryType: 'esriGeometryPolygon' }, featureSet: { geometryType: 'esriGeometryPolygon', features: [{
        geometry: { rings: rings, spatialReference: { wkid: 4326 } },
        symbol: { type: 'esriSFS', style: 'esriSFSSolid', color: [255, 214, 10, 55], outline: { type: 'esriSLS', style: 'esriSLSSolid', color: [255, 214, 10, 255], width: 3 } } }] } }] } }
    ],
    exportOptions: { outputSize: [640, 360], dpi: 96 }
  };
  var res = UrlFetchApp.fetch('https://utility.arcgisonline.com/arcgis/rest/services/Utilities/PrintingTools/GPServer/Export%20Web%20Map%20Task/execute', {
    method: 'post', payload: { Web_Map_as_JSON: JSON.stringify(wm), Format: 'JPG', Layout_Template: 'MAP_ONLY', f: 'json' }, muteHttpExceptions: true });
  var out = JSON.parse(res.getContentText());
  var link = out.results && out.results[0] && out.results[0].value && out.results[0].value.url;
  if (!link) { console.error('print failed: ' + res.getContentText().slice(0, 300)); return null; }
  return UrlFetchApp.fetch(link).getBlob().setName('lot.jpg');
}

// Keeps the outlined photo in a Drive folder ("JW Lighthomes Lot Photos", view-only link) so the Slack card never loses it.
function saveToDrive_(blob) {
  try {
    var props = PropertiesService.getScriptProperties();
    var folderId = props.getProperty('PHOTO_FOLDER_ID'), folder;
    try { folder = folderId && DriveApp.getFolderById(folderId); } catch (e) { folder = null; }
    if (!folder) { folder = DriveApp.createFolder('JW Lighthomes Lot Photos'); props.setProperty('PHOTO_FOLDER_ID', folder.getId()); }
    var file = folder.createFile(blob.setName('lot-' + Utilities.formatDate(new Date(), 'America/New_York', 'yyyyMMdd-HHmmss') + '.jpg'));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return 'https://lh3.googleusercontent.com/d/' + file.getId();
  } catch (err) { console.error(err); return null; }
}

/** Run once from the editor: asks for Drive permission and checks the outlined photo works. */
function testLotPhoto() {
  Logger.log(JSON.stringify(lotPhoto_('826 Magnolia Ct, Marco Island, FL 34145')));
}

// Free Google geocoder built into Apps Script (no key).
function geocode_(address) {
  try {
    if (!address) return null;
    var r = Maps.newGeocoder().geocode(String(address).replace(/&amp;/g, '&'));
    if (r.status !== 'OK' || !r.results.length) return null;
    var loc = r.results[0].geometry.location;
    return { lat: loc.lat, lng: loc.lng };
  } catch (err) { console.error(err); return null; }
}

// Esri World Imagery snapshot centred on the lot, ~120 m across.
function satellite_(lat, lng) {
  var dLat = 0.00045, dLng = dLat * 16 / 9 / Math.cos(lat * Math.PI / 180);
  var bbox = [lng - dLng, lat - dLat, lng + dLng, lat + dLat].map(function (x) { return x.toFixed(6); }).join(',');
  return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=' + bbox +
    '&bboxSR=4326&imageSR=3857&size=640,360&format=jpg&f=image';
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
  var sh = ss.getSheetByName('Leads') || ss.getSheets()[0];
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

/** Run once from the editor to create the Mailers tab and fill it with the 100 TEST codes (JW-10001..JW-10100). */
function seedTestMailers() {
  var sh = mailersSheet_();
  if (sh.getLastRow() > 1) return;
  var rows = [];
  for (var i = 1; i <= 100; i++) {
    var offer = 40000 + ((i * 7919) % 260) * 1000;
    rows.push(['JW-' + (10000 + i), offer, Math.round(offer * 1.35), Math.round(offer * 0.9), Math.round(offer * 1.2), '', '', '', '', '', '', '', '', '', 'TEST row, delete before real mailers']);
  }
  sh.getRange(2, 1, rows.length, MAILER_COLS.length).setValues(rows);
}

/** Run once from the editor to send a sample lead to Slack and the sheet. */
function testLead() {
  var out = doPost({ postData: { contents: JSON.stringify({
    code: 'JW-10001', name: 'Test Lead', phone: '(561) 555-0100', email: 'test@example.com',
    address: '123 Example Way', city: 'Marco Island', state: 'FL', zip: '34145', propertyType: 'Vacant lot',
    contactPref: 'Phone call', matchedMailer: true, notes: 'This is a test lead from the setup. Ignore.', source: 'setup-test'
  }) } });
  Logger.log(out.getContent());
}
