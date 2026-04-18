
# Instructions for Claude Code in Regression Tests Project

## Tech Stack and Structure
- Framework: Playwright + TypeScript
- Tests: in `tests/` folder
- Page Objects: in `page-objects/`
- Page Object Fixtures: in `fixtures/`
- Actions: in `utils/actions.ts`
- Assertions: in `utils/assertions.ts`
- Constants: in `constants/`
- Config: playwright.config.ts
- Run: `npx playwright test` (headless mode by default)

## Test Writing Rules
- Always use Page Object Model.
- Each test: describe/test with clear English names.
- Asserts: expect() with toBeVisible/toHaveText etc.
- Error handling: page.screenshot() on failure.
- Coverage: positive/negative/edge cases.
- No console.log in production code.

## Run Commands
- All tests: npx playwright test
- Single file: npx playwright test tests/login.spec.ts
- UI mode: npx playwright test --headed
- Report: npx playwright show-report

## What NOT to Do
- Don't change config without my confirmation.
- Don't install new packages without asking.
- Fix only failing tests from current run.

## Project Goals
Automate regression: generate/fix tests, run them, analyze reports.

## Azure DevOps Test Cases Structure
- CSV files: in azure-test-cases/
- Column format: ID, Title, Description, Steps, Expected Result, Suite Path
- Hierarchy: Epic → US/Story → Test Cases
- Generate tests: tests/[epic]/[us]-[story-slug].spec.ts
  Example: azure-test-cases/epic2-us2.1.csv → tests/epic2/us2.1-AWB-Summary.spec.ts

## Generation Rules by Hierarchy
- Group tests by Parent Story in describe blocks.
- File per Story: tests/epic2/us2.1-AWB-Summary.spec.ts
- describe('US 3.1 View warehouse structure')

## Initial Setup Fixture (for all tests)
Every test case starts after login. Create/use global fixture authenticatedPage in fixtures/authenticated-page.ts:

```typescript
import { test as base } from '@playwright/test';
import { SignInPage } from '../page-objects/sign-in-page';
import { AWBSummaryPage } from '../page-objects/awb-summary-page';
import { URLs } from '../constants/urls';

export const test = base.extend({
  authenticatedPage: async ({ page }, use) => {
    await page.goto(URLs.signInUrl);
    const signInPage = new SignInPage(page);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser('test@test.com', 'asik35@35piu');  // или метод с credentials
    await signInPage.clickContinue();
    const awbSummaryPage = new AWBSummaryPage(page);
    await awbSummaryPage.verifyAWBSummaryPage();
    await use({ page, awbSummaryPage });
  },
});

## File Naming Conventions
- Test files: `[epic]/[us]-[story-slug]-[page-name].spec.ts`
- Page Objects: `[Feature]Page.ts` (PascalCase)
- Use slugs: replace spaces with '-', lowercase

## Screenshot Naming
page.screenshot({ path: `screenshots/${test.info().title.replace(/\s+/g, '-')}.png` })

## Environment Variables
- Use `process.env.BASE_URL` instead of hardcoded URLs
- Credentials in `.env` file, never commit passwords

## Test Data Management
- Fake data: `faker.js` library
- Test data files: `test-data/[feature]/data.json`

---

## Skill: Generate Test Cases from US + Import to Azure DevOps

### Trigger
When the user provides a User Story (US) with Acceptance Criteria (AC) and asks to generate test cases and/or import them to Azure DevOps.

### Full Workflow (2 steps)

#### Step 1 — Generate CSV from Acceptance Criteria

**Input:** User Story title + Acceptance Criteria text.

**Rules for generating test cases:**
- For EACH acceptance criterion, generate multiple test cases covering:
  - Positive scenarios (happy path — the AC works as described)
  - Negative scenarios (what should NOT happen, e.g. "No possibility to...")
  - Edge cases (boundary conditions, retry after error, empty states, rapid actions)
  - Validation scenarios (UI feedback: toasts, badges, beeps, field resets, counters)
- Title format: `AC{N} — {Ability to... / No possibility to... / Ability to verify...}`
- Each test case has numbered steps with **Step Action** and **Step Expected** for EVERY step
- Multi-line expected results use literal newlines inside quoted CSV fields
- Priority: 1 = core functionality, 2 = important validation, 3 = minor/cosmetic

**CSV format** (must match Azure DevOps import format exactly):
```
ID,Work Item Type,Title,Test Step,Step Action,Step Expected,Priority,Area Path,Assigned To,State
,Test Case,AC1 — Ability to do something,,,,1,WMS,Yuliya Balakis <yuliya.balakis@rosaprima.com>,Design
,,,1,First action.,First expected result.,,,,
,,,2,Second action.,"Multi-line expected result line 1.
Multi-line expected result line 2.",,,,
,Test Case,AC1 — No possibility to do wrong thing,,,,2,WMS,Yuliya Balakis <yuliya.balakis@rosaprima.com>,Design
,,,1,First action.,Expected result.,,,,
```

**Key CSV rules:**
- Header row: `ID,Work Item Type,Title,Test Step,Step Action,Step Expected,Priority,Area Path,Assigned To,State`
- Test Case row: leave ID empty, set Work Item Type = "Test Case", fill Title + Priority + Area Path + Assigned To + State
- Step rows: leave ID/Work Item Type/Title empty, fill Test Step (number) + Step Action + Step Expected
- Multi-line expected results: wrap in double quotes, use real newlines (not \n)
- Quotes inside values: escape with double quotes ("" inside "")
- Area Path: `WMS`
- Assigned To: `Yuliya Balakis <yuliya.balakis@rosaprima.com>`
- State: `Design`

**Save CSV to:** `azure-test-cases/WMS_US-{N.M}-{Story-Slug}.csv`

#### Step 2 — Import CSV to Azure DevOps via REST API

**After generating CSV, automatically run the import script:**

```bash
AZURE_PAT="$AZURE_PAT" TEST_PLAN_ID="{planId}" TEST_SUITE_ID="{suiteId}" node scripts/import-test-cases-to-azure.js
```

**Before running, update these values in the script (or pass via env vars):**
- `CSV_PATH` — path to the newly generated CSV file
- `TEST_PLAN_ID` — from the Azure DevOps URL (`planId=XXXX`)
- `TEST_SUITE_ID` — from the Azure DevOps URL (`suiteId=XXXX`)
- `AZURE_PAT` — user must provide or have it set in environment

**Import script location:** `scripts/import-test-cases-to-azure.js`

**What the script does for each test case:**
1. Parses CSV → groups into test cases with steps
2. Creates Work Item (type: Test Case) via `POST /_apis/wit/workitems/$Test%20Case`
   - Sets: Title, Priority, Steps (XML), Area Path, Assigned To, State
3. Adds test case to the specified Suite via `POST /_apis/testplan/Plans/{planId}/Suites/{suiteId}/TestCase`
   - Configuration ID: `44` (Windows 10 — default for this project)

**Critical: Steps XML encoding**
- Multi-line expected results use `&lt;br/&gt;` (entity-encoded) for line breaks inside the XML
- Content inside `<parameterizedString isformatted="true">` must have `<`, `>`, `&`, `"` entity-escaped
- Do NOT use literal `<br/>` — Azure DevOps treats it as XML element and loses the expected result text

**Azure DevOps API details:**
- Org URL: `https://dev.azure.com/rosaprima`
- Project: `WMS`
- API version: `7.1`
- Auth: Basic auth with PAT (`:PAT` base64-encoded)

### Ask the user for:
1. The US text with acceptance criteria (or a document/link to read)
2. The Azure DevOps Test Plan URL (to extract planId and suiteId)
3. The PAT (if not already set in env — remind them to never share it in chat)
