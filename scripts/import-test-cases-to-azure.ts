/**
 * Import test cases from CSV into Azure DevOps Test Plan.
 *
 * Usage:
 *   npx ts-node scripts/import-test-cases-to-azure.ts
 *
 * Required env variables:
 *   AZURE_PAT          — Personal Access Token
 *   AZURE_ORG_URL      — e.g. https://dev.azure.com/rosaprima
 *   AZURE_PROJECT      — e.g. WMS
 *   TEST_PLAN_ID       — e.g. 8829
 *   TEST_SUITE_ID      — e.g. 11534
 */

import * as fs from 'fs';
import * as path from 'path';

// --------------- Configuration ---------------
const ORG_URL = process.env.AZURE_ORG_URL || 'https://dev.azure.com/rosaprima';
const PROJECT = process.env.AZURE_PROJECT || 'WMS';
const PAT = process.env.AZURE_PAT || '';
const PLAN_ID = process.env.TEST_PLAN_ID || '8829';
const SUITE_ID = process.env.TEST_SUITE_ID || '11534';
const CSV_PATH = path.resolve(__dirname, '../azure-test-cases/WMS_US-10.2-Scan-Farm-Label-Shipping-Label.csv');
const API_VERSION = '7.1';
const AREA_PATH = 'WMS';
const ASSIGNED_TO = 'Yuliya Balakis <yuliya.balakis@rosaprima.com>';

// --------------- Types ---------------
interface TestStep {
  index: number;
  action: string;
  expected: string;
}

interface TestCase {
  title: string;
  priority: number;
  steps: TestStep[];
}

// --------------- CSV Parser ---------------
function parseCSV(filePath: string): TestCase[] {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const testCases: TestCase[] = [];
  let current: TestCase | null = null;

  // Split into rows respecting quoted fields with newlines
  const rows = splitCSVRows(raw);

  // Skip header row
  for (let i = 1; i < rows.length; i++) {
    const cols = parseCSVRow(rows[i]);
    if (cols.length < 6) continue;

    const [id, workItemType, title, stepIndex, stepAction, stepExpected, priority] = cols;

    if (workItemType.trim() === 'Test Case') {
      // New test case
      if (current) testCases.push(current);
      current = {
        title: title.trim(),
        priority: parseInt(priority?.trim()) || 2,
        steps: [],
      };
    } else if (current && stepIndex.trim() && stepAction.trim()) {
      // Test step belonging to current test case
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

/** Split CSV text into rows, respecting quoted fields that contain newlines */
function splitCSVRows(text: string): string[] {
  const rows: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
        current += ch;
      }
    } else if (ch === '\n' && !inQuotes) {
      rows.push(current);
      current = '';
    } else if (ch === '\r' && !inQuotes) {
      // skip \r
    } else {
      current += ch;
    }
  }
  if (current.trim()) rows.push(current);
  return rows;
}

/** Parse a single CSV row into columns */
function parseCSVRow(row: string): string[] {
  const cols: string[] = [];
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

// --------------- Azure DevOps API ---------------
function authHeader(): string {
  return 'Basic ' + Buffer.from(':' + PAT).toString('base64');
}

/** Build the XML <steps> payload that Azure DevOps expects for test case steps */
function buildStepsXml(steps: TestStep[]): string {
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

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br/>');
}

async function createTestCase(tc: TestCase): Promise<number> {
  const stepsXml = buildStepsXml(tc.steps);

  const body = [
    {
      op: 'add',
      path: '/fields/System.Title',
      value: tc.title,
    },
    {
      op: 'add',
      path: '/fields/Microsoft.VSTS.Common.Priority',
      value: tc.priority,
    },
    {
      op: 'add',
      path: '/fields/Microsoft.VSTS.TCM.Steps',
      value: stepsXml,
    },
    {
      op: 'add',
      path: '/fields/System.AreaPath',
      value: AREA_PATH,
    },
    {
      op: 'add',
      path: '/fields/System.AssignedTo',
      value: ASSIGNED_TO,
    },
    {
      op: 'add',
      path: '/fields/System.State',
      value: 'Design',
    },
  ];

  const url = `${ORG_URL}/${PROJECT}/_apis/wit/workitems/$Test%20Case?api-version=${API_VERSION}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json-patch+json',
      Authorization: authHeader(),
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to create test case "${tc.title}": ${response.status} ${text}`);
  }

  const data = (await response.json()) as { id: number };
  return data.id;
}

async function addTestCaseToSuite(testCaseId: number): Promise<void> {
  const url =
    `${ORG_URL}/${PROJECT}/_apis/testplan/Plans/${PLAN_ID}/Suites/${SUITE_ID}/TestCase?api-version=${API_VERSION}`;

  const body = [{ pointAssignments: [{ configurationId: 44 }], workItem: { id: testCaseId } }];

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authHeader(),
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to add TC ${testCaseId} to suite: ${response.status} ${text}`);
  }
}

// --------------- Main ---------------
async function main() {
  if (!PAT) {
    console.error('ERROR: Set AZURE_PAT environment variable with your Personal Access Token.');
    process.exit(1);
  }

  console.log(`Parsing CSV: ${CSV_PATH}`);
  const testCases = parseCSV(CSV_PATH);
  console.log(`Found ${testCases.length} test cases.\n`);

  const createdIds: { title: string; id: number }[] = [];

  for (const tc of testCases) {
    try {
      console.log(`Creating: "${tc.title}" (${tc.steps.length} steps, priority ${tc.priority})`);
      const id = await createTestCase(tc);
      console.log(`  -> Created Work Item ID: ${id}`);

      console.log(`  -> Adding to Test Plan ${PLAN_ID}, Suite ${SUITE_ID}...`);
      await addTestCaseToSuite(id);
      console.log(`  -> Added to suite.\n`);

      createdIds.push({ title: tc.title, id });
    } catch (err) {
      console.error(`  ERROR: ${(err as Error).message}\n`);
    }
  }

  console.log('\n=== Summary ===');
  console.log(`Created ${createdIds.length} / ${testCases.length} test cases:\n`);
  for (const item of createdIds) {
    console.log(`  [${item.id}] ${item.title}`);
  }
}

main();
