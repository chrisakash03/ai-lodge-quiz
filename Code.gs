// ============================================================
//  AI LODGE — Google Apps Script Web App
//  Receives POST requests from the quiz site and writes rows
//  to the linked Google Sheet.
//
//  SETUP INSTRUCTIONS (read before deploying):
//  1. Open your Google Sheet
//  2. Copy the Sheet ID from the URL:
//       https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit
//     Paste it into SPREADSHEET_ID below (required for web apps).
//  3. Extensions → Apps Script → paste this file (replace default code) → Save
//  4. Deploy → New deployment → gear icon → Web app
//     - Description: anything (e.g. "Quiz endpoint")
//     - Execute as: Me  (your Google account)
//     - Who has access: Anyone   ← REQUIRED; "Only myself" causes 403
//     - Click Deploy → Authorize when prompted
//  5. Copy the Web app URL ending in /exec (NOT /dev)
//  6. Paste that URL into js/quiz.js as APPS_SCRIPT_URL
//  7. After ANY edit to this script: Deploy → Manage deployments →
//     pencil icon → Version: New version → Deploy
//  VERIFY (both checks required):
//     GET  /exec → {"status":"ok","message":"AI Lodge endpoint is live."}
//     POST /exec (form field payload=JSON) → {"status":"success","message":"Row written."}
//     If GET works but POST returns 405, redeploy — doPost is missing from deployment.
//     If you see "You need access" or sign-in, set Who has access: Anyone.
//     If POST returns getSheetByName null error, set SPREADSHEET_ID and redeploy.
// ============================================================

// REQUIRED for web app deployments — getActiveSpreadsheet() is null in doPost.
// From your sheet URL: https://docs.google.com/spreadsheets/d/PASTE_ID_HERE/edit
const SPREADSHEET_ID = "1CR7B8Hr4Toxb6eTOKvzxV8eOgTeRwnWS_UR4fz9E5iI";

// The name of the sheet tab that will receive responses.
// If this sheet tab doesn't exist yet, the script will create it.
const SHEET_NAME = "Responses";

// Column headers — order matters, must match the appendRow call below.
const HEADERS = [
  "Timestamp",
  "Name",
  "Email",
  "Q1",
  "Q2",
  "Q3",
  "Q4",
  "Q5",
  "Q6",
  "Q7 Link",
  "Q7 Response",
  "Q8",
  "Q9",
  "Score Breakdown",
  "Final Profile",
];

// ── SPREADSHEET ACCESS ───────────────────────────────────────
// Web apps cannot use getActiveSpreadsheet() in doPost — it returns null.
// Try bound spreadsheet first (container-bound scripts), then openById.
function isSpreadsheetConfigured_() {
  return Boolean(SPREADSHEET_ID && SPREADSHEET_ID !== "YOUR_SPREADSHEET_ID_HERE");
}

function getSpreadsheet_() {
  const bound = SpreadsheetApp.getActiveSpreadsheet();
  if (bound) return bound;

  if (isSpreadsheetConfigured_()) {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }

  throw new Error(
    "SPREADSHEET_ID is not set in Code.gs (still YOUR_SPREADSHEET_ID_HERE?). " +
    "Paste your Sheet ID, then Deploy → Manage deployments → pencil → New version → Deploy."
  );
}

// ── CORS / HEALTH CHECK ──────────────────────────────────────
// Browser clients POST with application/x-www-form-urlencoded (field: payload)
// or text/plain JSON — both avoid an OPTIONS preflight.
// Deploy as Web App with "Who has access: Anyone".
function doGet(e) {
  try {
    const configured = isSpreadsheetConfigured_();
    const ss = getSpreadsheet_();
    return buildResponse({
      status: "ok",
      message: "AI Lodge endpoint is live.",
      spreadsheetConfigured: configured,
      spreadsheetId: configured ? SPREADSHEET_ID : null,
      spreadsheet: ss.getName(),
    });
  } catch (err) {
    return buildResponse({
      status: "error",
      message: err.toString(),
      spreadsheetConfigured: isSpreadsheetConfigured_(),
      spreadsheetId: isSpreadsheetConfigured_() ? SPREADSHEET_ID : null,
    }, 500);
  }
}

// ── PARSE REQUEST BODY ───────────────────────────────────────
// Accepts:
//   • HTML form POST (e.parameter.payload) — CORS-proof, preferred from browsers
//   • text/plain JSON body (fetch, no preflight)
//   • application/x-www-form-urlencoded raw body
function parseRequestData_(e) {
  if (!e) {
    throw new Error("No POST data received.");
  }

  // HTML <form> submissions populate e.parameter directly.
  if (e.parameter) {
    if (e.parameter.payload) return JSON.parse(e.parameter.payload);
    if (e.parameter.data) return JSON.parse(e.parameter.data);
  }

  if (!e.postData || !e.postData.contents) {
    throw new Error("No POST body received.");
  }

  const contents = e.postData.contents;
  const mimeType = (e.postData.type || "").toLowerCase();

  if (mimeType.indexOf("application/x-www-form-urlencoded") !== -1) {
    const params = {};
    contents.split("&").forEach(function (pair) {
      const parts = pair.split("=");
      const key = decodeURIComponent(parts[0] || "");
      const val = decodeURIComponent((parts[1] || "").replace(/\+/g, " "));
      if (key) params[key] = val;
    });
    if (params.payload) return JSON.parse(params.payload);
    if (params.data) return JSON.parse(params.data);
  }

  return JSON.parse(contents);
}

// ── MAIN HANDLER ─────────────────────────────────────────────
function doPost(e) {
  try {
    const data = parseRequestData_(e);

    // Get or create the response sheet
    const ss = getSpreadsheet_();
    if (!ss) {
      throw new Error(
        "Spreadsheet is null — set SPREADSHEET_ID in Code.gs and redeploy " +
        "(Deploy → Manage deployments → pencil → New version)."
      );
    }

    let sheet = ss.getSheetByName(SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADERS);
      // Freeze the header row
      sheet.setFrozenRows(1);
      // Bold the headers
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    }

    // Check if headers exist; add them if the sheet was manually cleared
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    }

    // Build the row in the same order as HEADERS
    const row = [
      new Date(),           // Timestamp
      data.name        || "",
      data.email       || "",
      data.q1          || "",
      data.q2          || "",
      data.q3          || "",
      data.q4          || "",
      data.q5          || "",
      data.q6          || "",
      data.q7_link     || "",
      data.q7_response || "",
      data.q8          || "",
      data.q9          || "",
      data.score_breakdown || "",
      data.final_profile   || "",
    ];

    sheet.appendRow(row);

    // Auto-resize columns for readability (runs fast enough not to matter)
    sheet.autoResizeColumns(1, HEADERS.length);

    return buildResponse({ status: "success", message: "Row written." });

  } catch (err) {
    return buildResponse({ status: "error", message: err.toString() }, 500);
  }
}

// ── RESPONSE HELPER ──────────────────────────────────────────
function buildResponse(obj, code) {
  const output = ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
  return output;
}
