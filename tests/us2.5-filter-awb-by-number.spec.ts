import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

const AWB_LOGISTICS_ROUTE_ANY = '**/awb/logistics?**';

// Known AWB number from the system for search tests
const FULL_AWB_NUMBER = '111-1111-1111A';

test.describe('US 2.5 Filter AWB by Number', () => {
  test.use({ navigationTimeout: 120000, actionTimeout: 60000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage }, testInfo) => {
    testInfo.setTimeout(120000);
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
  });

  test('[8951] Ability to filter the AWB list by the full AWB number', async ({ page, awbSummaryPage }) => {
    await awbSummaryPage.searchByAWBMaster(FULL_AWB_NUMBER);
    await page.waitForLoadState('networkidle');

    await expect(awbSummaryPage.awbRows.first()).toBeVisible({ timeout: 60000 });
    await expect(awbSummaryPage.awbRows.first()).toContainText(FULL_AWB_NUMBER);
  });

  test('[8952] Ability to filter the AWB list by the last 3 digits of the AWB number', async ({ page, awbSummaryPage }) => {
    const last3 = FULL_AWB_NUMBER.slice(-3);

    await awbSummaryPage.searchByAWBMaster(last3);
    await page.waitForLoadState('networkidle');

    await expect(awbSummaryPage.awbRows.first()).toBeVisible();
  });

  test('[8953] Ability to filter the AWB list by the first 3 numbers of the AWB number', async ({ page, awbSummaryPage }) => {
    const first3 = FULL_AWB_NUMBER.slice(0, 3);

    await awbSummaryPage.searchByAWBMaster(first3);
    await page.waitForLoadState('networkidle');

    await expect(awbSummaryPage.awbRows.first()).toBeVisible();
  });

  test('[8954] Ability to filter the AWB list by the middle 3 digits of the AWB number', async ({ page, awbSummaryPage }) => {
    const mid = Math.floor((FULL_AWB_NUMBER.length - 3) / 2);
    const middle3 = FULL_AWB_NUMBER.slice(mid, mid + 3);

    await awbSummaryPage.searchByAWBMaster(middle3);
    await page.waitForLoadState('networkidle');

    await expect(awbSummaryPage.awbRows.first()).toBeVisible();
  });

  test('[8955] Ability to filter the AWB list by the partial AWB number', async ({ page, awbSummaryPage }) => {
    // First sequential 4 digits
    const first4 = FULL_AWB_NUMBER.slice(0, 4);
    await awbSummaryPage.searchByAWBMaster(first4);
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Last sequential 4 digits
    const last4 = FULL_AWB_NUMBER.slice(-4);
    await awbSummaryPage.searchByAWBMaster(last4);
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Middle sequential 4 digits
    const midStart = Math.floor((FULL_AWB_NUMBER.length - 4) / 2);
    const middle4 = FULL_AWB_NUMBER.slice(midStart, midStart + 4);
    await awbSummaryPage.searchByAWBMaster(middle4);
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // 11 digits of the AWB number (or full length if shorter)
    const digits11 = FULL_AWB_NUMBER.slice(0, 11);
    await awbSummaryPage.searchByAWBMaster(digits11);
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();
  });

  test('[8956] Ability to see the corresponding message if there is no AWB matches the filter input', async ({ page, awbSummaryPage }) => {
    // Step 2: Enter 1 digit - full list should still be displayed
    await awbSummaryPage.searchByAWBMaster('1');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 3: Enter 2 digits - full list should still be displayed
    await awbSummaryPage.searchByAWBMaster('12');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 4: Special chars - "No results found"
    await awbSummaryPage.searchByAWBMaster('!@#$%^');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();

    // Step 5: Cyrillic letters - "No results found"
    await awbSummaryPage.searchByAWBMaster('абвгд');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();

    // Step 6: Latin letters - "No results found"
    await awbSummaryPage.searchByAWBMaster('zzzzz');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();

    // Step 7: Spaces only - "No results found"
    await awbSummaryPage.searchByAWBMaster('   ');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();

    // Step 8: Leading spaces + part of AWB number - list should change
    const partOfAwb = FULL_AWB_NUMBER.slice(0, 4);
    await awbSummaryPage.searchByAWBMaster('  ' + partOfAwb);
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 9: Trailing spaces + part of AWB number - list should change
    await awbSummaryPage.searchByAWBMaster(partOfAwb + '  ');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 10: Spaces in the middle of AWB number - "No results found"
    const midIndex = Math.floor(FULL_AWB_NUMBER.length / 2);
    const awbWithSpaces = FULL_AWB_NUMBER.slice(0, midIndex) + ' ' + FULL_AWB_NUMBER.slice(midIndex);
    await awbSummaryPage.searchByAWBMaster(awbWithSpaces);
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();

    // Step 11: 11 random digits that don't match - "No results found"
    await awbSummaryPage.searchByAWBMaster('99988877766');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();

    // Step 12: Full AWB + 1 extra digit - "No results found"
    await awbSummaryPage.searchByAWBMaster(FULL_AWB_NUMBER + '9');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();

    // Step 13: 100 digits - "No results found"
    await awbSummaryPage.searchByAWBMaster('1'.repeat(100));
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();

    // Step 14: AWB number in wrong format - "No results found"
    await awbSummaryPage.searchByAWBMaster('34545644645');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();

    // Step 15: AWB number with double dashes - "No results found"
    await awbSummaryPage.searchByAWBMaster('345--4564-4645');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();

    // Step 16: AWB number with slashes - "No results found"
    await awbSummaryPage.searchByAWBMaster('345/4564/4645');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.noResultsMessage).toBeVisible();
  });
});

test.describe('US 2.5 Filter AWB by Number - Mocked scenarios', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test('[8958] Ability to see the corresponding error message if the request to filter by AWB Number fails with BE errors', async ({ page, signInPage, awbSummaryPage }) => {
    test.setTimeout(120000);
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();

    const errorStatusCodes = [503, 502, 500, 400];

    for (const statusCode of errorStatusCodes) {
      await page.route(AWB_LOGISTICS_ROUTE_ANY, async route => {
        if (route.request().method() === 'GET') {
          await route.fulfill({
            status: statusCode,
            body: JSON.stringify({ error: 'Server Error' }),
            headers: { 'content-type': 'application/json' },
          });
        } else {
          await route.continue();
        }
      });

      // Clear input and type a unique value to ensure a new request is triggered
      await awbSummaryPage.searchByAWBMasterInput.clear();
      await awbSummaryPage.searchByAWBMaster(`TEST${statusCode}`);
      await page.waitForLoadState('networkidle');

      await expect(awbSummaryPage.errorMessage).toBeVisible({ timeout: 30000 });

      await page.unrouteAll();

      // Reload page for next iteration
      await page.reload();
      await page.waitForLoadState('networkidle');
      await awbSummaryPage.verifyAWBSummaryPage();
    }
  });
});
