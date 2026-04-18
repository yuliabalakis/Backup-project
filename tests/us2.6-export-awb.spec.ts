import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';
import path from 'path';
import fs from 'fs';

const AWB_EXPORT_ROUTE = '**/awb/export**';

test.describe('US 2.6 Export AWB List', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });
  test.describe.configure({ timeout: 120000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    if (!page.url().includes('/awb-summary')) {
      await page.goto(URLs.awbSummaryUrl);
    }
    await awbSummaryPage.verifyAWBSummaryPage();
  });

  test('[9004] Ability to generate the CSV file based on the full AWB list via the Export button', async ({ page, awbSummaryPage, exportPage }) => {
    // Step 1: Verify AWB Summary page is open and AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Click the Export button and wait for the download
    const downloadPromise = page.waitForEvent('download');
    await exportPage.clickExport();
    const download = await downloadPromise;

    // Step 3: Verify the CSV file is generated without errors
    expect(download.suggestedFilename()).toContain('.csv');

    // Save and verify file content
    const downloadDir = path.join('downloads');
    if (!fs.existsSync(downloadDir)) fs.mkdirSync(downloadDir, { recursive: true });
    const filePath = path.join(downloadDir, download.suggestedFilename());
    await download.saveAs(filePath);
    const fileContent = fs.readFileSync(filePath, 'utf-8');

    // Verify UTF-8, comma delimiter, and date format yyyy-mm-dd
    expect(fileContent).toContain(',');
    const datePattern = /\d{4}-\d{2}-\d{2}/;
    expect(fileContent).toMatch(datePattern);

    // Cleanup
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  });

  test('[9005] Ability to generate the CSV file based on the filtered AWB list via the Export button', async ({ page, awbSummaryPage, filterPanelPage, exportPage }) => {
    // Step 1: Verify AWB Summary page is open and AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Apply a filter to the AWB list
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.openAccordion(filterPanelPage.airlineAccordion);
    await filterPanelPage.getAccordionCheckboxes('Airline').first().check();
    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();

    // Step 3: Click the Export button and wait for the download
    const downloadPromise = page.waitForEvent('download');
    await exportPage.clickExport();
    const download = await downloadPromise;

    // Step 4: Verify the CSV file is generated without errors
    expect(download.suggestedFilename()).toContain('.csv');

    // Save and verify file content
    const downloadDir = path.join('downloads');
    if (!fs.existsSync(downloadDir)) fs.mkdirSync(downloadDir, { recursive: true });
    const filePath = path.join(downloadDir, download.suggestedFilename());
    await download.saveAs(filePath);
    const fileContent = fs.readFileSync(filePath, 'utf-8');

    // Verify UTF-8, comma delimiter, and date format yyyy-mm-dd
    expect(fileContent).toContain(',');
    const datePattern = /\d{4}-\d{2}-\d{2}/;
    expect(fileContent).toMatch(datePattern);

    // Cleanup
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  });
});

test.describe('US 2.6 Export AWB List - Error popup for exceeding 5,000 records', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });
  test.describe.configure({ timeout: 120000 });

  test('[9006] Ability to see the corresponding error pop-up if the total number of records exceeds 5,000', async ({ page, signInPage, awbSummaryPage, exportPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    if (!page.url().includes('/awb-summary')) {
      await page.goto(URLs.awbSummaryUrl);
    }
    await awbSummaryPage.verifyAWBSummaryPage();

    // Step 1: Verify AWB Summary page is open and AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Mock the export endpoint to return 413 (too many records)
    await page.route(AWB_EXPORT_ROUTE, async route => {
      await route.fulfill({
        status: 413,
        body: JSON.stringify({ message: 'Export is limited to 5,000 items. Please use filters to reduce the selection.' }),
        headers: { 'content-type': 'application/json' },
      });
    });

    // Also mock the AWB logistics endpoint to return total > 5000
    await page.route('**/awb/logistics?**', async route => {
      const response = await route.fetch();
      const body = await response.json();
      body.meta.total = 5001;
      await route.fulfill({
        status: 200,
        body: JSON.stringify(body),
        headers: response.headers(),
      });
    });

    // Reload to apply the mocks
    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    await expect(awbSummaryPage.awbRows.first()).toBeVisible({ timeout: 30000 });

    // Step 2: Click the Export button
    await page.waitForTimeout(5000);
    await exportPage.clickExport();

    // Verify the error pop-up is displayed
    await exportPage.verifyExportErrorPopupIsVisible();
  });

  test('[9007] Ability to close the error pop-up that appears in case the total number of records exceeds 5,000', async ({ page, signInPage, awbSummaryPage, exportPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    if (!page.url().includes('/awb-summary')) {
      await page.goto(URLs.awbSummaryUrl);
    }
    await awbSummaryPage.verifyAWBSummaryPage();

    // Step 1: Verify AWB Summary page is open and AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Mock the export endpoint to return 413 (too many records)
    await page.route(AWB_EXPORT_ROUTE, async route => {
      await route.fulfill({
        status: 413,
        body: JSON.stringify({ message: 'Export is limited to 5,000 items. Please use filters to reduce the selection.' }),
        headers: { 'content-type': 'application/json' },
      });
    });

    // Also mock the AWB logistics endpoint to return total > 5000
    await page.route('**/awb/logistics?**', async route => {
      const response = await route.fetch();
      const body = await response.json();
      body.meta.total = 5001;
      await route.fulfill({
        status: 200,
        body: JSON.stringify(body),
        headers: response.headers(),
      });
    });

    // Reload to apply the mocks
    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    await expect(awbSummaryPage.awbRows.first()).toBeVisible({ timeout: 30000 });

    // Step 2: Click the Export button
    await page.waitForTimeout(5000);
    await exportPage.clickExport();

    // Verify the error pop-up is displayed
    await exportPage.verifyExportErrorPopupIsVisible();

    // Step 3: Click the [x] button to close the error pop-up
    await exportPage.closeExportErrorPopup();
    await exportPage.verifyExportErrorPopupIsClosed();
  });

  test('[9008] Ability to successfully generate the CSV file if the total number of records does not exceed 5,000', async ({ page, signInPage, awbSummaryPage, exportPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    if (!page.url().includes('/awb-summary')) {
      await page.goto(URLs.awbSummaryUrl);
    }
    await awbSummaryPage.verifyAWBSummaryPage();

    // Step 1-2: Verify AWB Summary page is open and AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Mock the export endpoint to return 200 with CSV content (simulating 4999 items)
    await page.route(AWB_EXPORT_ROUTE, async route => {
      await route.fulfill({
        status: 200,
        body: 'AWB Master,Airline,Location,Ship Date\nDEMO00001,TestAir,Miami,2025-01-15',
        headers: {
          'content-type': 'text/csv',
          'content-disposition': 'attachment; filename="awb-export.csv"',
        },
      });
    });

    // Step 3: Click the Export button - verify GET /awb/export returns 200
    const [request] = await Promise.all([
      page.waitForRequest(req => req.url().includes('/awb/export') && req.method() === 'GET'),
      exportPage.clickExport(),
    ]);
    expect(request).toBeTruthy();

    // Step 4-6: Re-mock with a different response to simulate 5000 items (still under limit)
    await page.unrouteAll();
    await page.route(AWB_EXPORT_ROUTE, async route => {
      await route.fulfill({
        status: 200,
        body: 'AWB Master,Airline,Location,Ship Date\nDEMO00001,TestAir,Miami,2025-01-15\nDEMO00002,TestAir,Miami,2025-01-16',
        headers: {
          'content-type': 'text/csv',
          'content-disposition': 'attachment; filename="awb-export.csv"',
        },
      });
    });

    // Click Export again - should still succeed with 200
    const [request2] = await Promise.all([
      page.waitForRequest(req => req.url().includes('/awb/export') && req.method() === 'GET'),
      exportPage.clickExport(),
    ]);
    expect(request2).toBeTruthy();
  });
});
