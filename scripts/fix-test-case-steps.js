/**
 * Fix test case steps in Azure DevOps — re-uploads corrected steps XML
 * with entity-encoded <br/> tags so expected results display properly.
 *
 * Usage:
 *   AZURE_PAT="your-token" node scripts/fix-test-case-steps.js
 */

const fs = require('fs');
const path = require('path');

const ORG_URL = 'https://dev.azure.com/rosaprima';
const PROJECT = 'WMS';
const PAT = process.env.AZURE_PAT || '';
const API_VERSION = '7.1';
const CSV_PATH = path.resolve(__dirname, '../azure-test-cases/WMS_US-10.2-Scan-Farm-Label-Shipping-Label.csv');

// Work item IDs created in the first import (11936–11980)
const WORK_ITEM_IDS = [];
for (let id = 11936; id <= 11980; id++) {
  WORK_ITEM_IDS.push(id);
}

// --------------- CSV Parser (same as import script) ---------------
function parseCSV(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const testCases = [];
  let current = null;

  const rows = splitCSVRows(raw);

  for (let i = 1; i < rows.length; i++) {
    const cols = parseCSVRow(rows[i]);
    if (cols.length < 6) continue;

    const [_id, workItemType, title, stepIndex, stepAction, stepExpected, priority] = cols;

    if (workItemType.trim() === 'Test Case') {
      if (current) testCases.push(current);
      current = {
        title: title.trim(),
        priority: parseInt(priority?.trim()) || 2,
        steps: [],
      };
    } else if (current && stepIndex.trim() && stepAction.trim()) {
      current.steps.push({
        index: parseInt(stepIndex.trim()),
        action: stepAction.trim(),
        expected: stepExpected.trim(),
      });
    }
  }
  if (current) testCases.push(current);
  return testCases;
}

function splitCSVRows(text) {
  const rows = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
        current += ch;
      }
    } else if (ch === '\n' && !inQuotes) {
      rows.push(current);
      current = '';
    } else if (ch === '\r' && !inQuotes) {
      // skip
    } else {
      current += ch;
    }
  }
  if (current.trim()) rows.push(current);
  return rows;
}

function parseCSVRow(row) {
  const cols = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < row.length; i++) {
    const ch = row[i];
    if (ch === '"') {
      if (inQuotes && row[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cols.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cols.push(current);
  return cols;
}

// --------------- XML / API ---------------
function authHeader() {
  return 'Basic ' + Buffer.from(':' + PAT).toString('base64');
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '&lt;br/&gt;');
}

function buildStepsXml(steps) {
  let xml = '<steps id="0" last="' + steps.length + '">';
  for (const step of steps) {
    const action = escapeXml(step.action);
    const expected = escapeXml(step.expected);
    xml += `<step id="${step.index}" type="ValidateStep">`;
    xml += `<parameterizedString isformatted="true">${action}</parameterizedString>`;
    xml += `<parameterizedString isformatted="true">${expected}</parameterizedString>`;
    xml += '</step>';
  }
  xml += '</steps>';
  return xml;
}

async function updateTestCaseSteps(workItemId, stepsXml) {
  const body = [
    {
      op: 'replace',
      path: '/fields/Microsoft.VSTS.TCM.Steps',
      value: stepsXml,
    },
  ];

  const url = `${ORG_URL}/${PROJECT}/_apis/wit/workitems/${workItemId}?api-version=${API_VERSION}`;

  const response = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json-patch+json',
      Authorization: authHeader(),
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to update WI ${workItemId}: ${response.status} ${text}`);
  }
}

// --------------- Main ---------------
async function main() {
  if (!PAT) {
    console.error('ERROR: Set AZURE_PAT environment variable.');
    process.exit(1);
  }

  const testCases = parseCSV(CSV_PATH);
  console.log(`Parsed ${testCases.length} test cases from CSV.`);
  console.log(`Will update ${WORK_ITEM_IDS.length} work items (${WORK_ITEM_IDS[0]}–${WORK_ITEM_IDS[WORK_ITEM_IDS.length - 1]}).\n`);

  if (testCases.length !== WORK_ITEM_IDS.length) {
    console.error(`ERROR: CSV has ${testCases.length} test cases but expected ${WORK_ITEM_IDS.length}. Aborting.`);
    process.exit(1);
  }

  let updated = 0;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const wiId = WORK_ITEM_IDS[i];
    const stepsXml = buildStepsXml(tc.steps);

    try {
      console.log(`Updating [${wiId}] "${tc.title}" (${tc.steps.length} steps)...`);
      await updateTestCaseSteps(wiId, stepsXml);
      console.log(`  -> Done.`);
      updated++;
    } catch (err) {
      console.error(`  ERROR: ${err.message}`);
    }
  }

  console.log(`\n=== Updated ${updated} / ${testCases.length} test cases. ===`);
}

main();
