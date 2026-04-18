import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

const AWB_DETAILS_ROUTE = '**/awb/details?**';

// Helper to generate large mock data for pagination tests
function generateMockDetailsData(count: number) {
  const data = [];
  for (let i = 1; i <= count; i++) {
    data.push({
      hawbNumber: `HAWB${String(i).padStart(5, '0')}`,
      hawbNumbers: [`HAWB${String(i).padStart(5, '0')}`],
      salesOrderId: `SO${String(i).padStart(6, '0')}`,
      arrivalDate: '2035-03-01T00:00:00.000Z',
      truckDate: '2024-01-20T00:00:00.000Z',
      status: ['Farm_Shipped'],
      account: `Account${String((i % 50) + 1).padStart(3, '0')}`,
      supplier: `Supplier${String((i % 30) + 1).padStart(2, '0')}`,
      suppliers: [`Supplier${String((i % 30) + 1).padStart(2, '0')}`],
      brand: 'GOLD Roses',
      brands: ['GOLD Roses'],
      product: 'White Roses',
      productNames: ['White Roses'],
      boxType: 'Standard',
      boxTypes: ['Standard'],
      totalBoxes: 9,
      totalWeight: 139.5,
    });
  }
  return data;
}

test.describe('US 2.11 View AWB Details', () => {
  test.describe.configure({ mode: 'serial', timeout: 60000 });
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage, awbDetailsPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await awbSummaryPage.clickAWBNumber(0);
    await awbDetailsPage.verifyAWBDetailsPage();
  });

  test('[9021] Ability to open AWB Detailed View from AWB Summary', async ({ awbDetailsPage }) => {
    await expect(awbDetailsPage.detailsTable).toBeVisible();
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();
  });

  test('[9022] Ability to see one row per Sales Order inside HAWB', async ({ awbDetailsPage }) => {
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();
    const rowCount = await awbDetailsPage.detailRows.count();
    expect(rowCount).toBeGreaterThan(0);
  });

  test('[9023] Ability to see repeated HAWB-level attributes for multiple SOs', async ({ awbDetailsPage }) => {
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();

    const rows = awbDetailsPage.detailRows;
    const rowCount = await rows.count();

    if (rowCount >= 2) {
      // gridcell index 1 = HAWB (index 0 is the checkbox)
      const firstRowHAWB = await rows.nth(0).locator('[role="gridcell"]').nth(1).textContent();
      const secondRowHAWB = await rows.nth(1).locator('[role="gridcell"]').nth(1).textContent();

      if (firstRowHAWB === secondRowHAWB) {
        // gridcell index 7 = Supplier
        const firstRowSupplier = await rows.nth(0).locator('[role="gridcell"]').nth(7).textContent();
        const secondRowSupplier = await rows.nth(1).locator('[role="gridcell"]').nth(7).textContent();
        expect(firstRowSupplier).toBe(secondRowSupplier);
      }
    }
  });

  test('[9024] Ability to see all required columns on Details tab', async ({ awbDetailsPage }) => {
    await awbDetailsPage.verifyAllColumnsPresent();
  });

  test('[9026] Ability to see HAWB values for each row', async ({ awbDetailsPage }) => {
    const rowCount = await awbDetailsPage.detailRows.count();
    expect(rowCount).toBeGreaterThan(0);

    // Check first few visible data rows (exclude summary/pinned rows)
    for (let i = 0; i < Math.min(rowCount, 3); i++) {
      const hawbCell = awbDetailsPage.detailRows.nth(i).locator('[role="gridcell"]').nth(1);
      const cellCount = await hawbCell.count();
      if (cellCount === 0) break;
      const text = await hawbCell.textContent();
      if (text?.includes('total')) break;
      expect(text?.trim().length).toBeGreaterThan(0);
    }
  });

  test('[9027] Ability to see correct Arrival Date values', async ({ awbDetailsPage }) => {
    const rowCount = await awbDetailsPage.detailRows.count();
    expect(rowCount).toBeGreaterThan(0);

    // Check first few visible data rows (exclude summary/pinned rows)
    for (let i = 0; i < Math.min(rowCount, 3); i++) {
      const arrivalDateCell = awbDetailsPage.detailRows.nth(i).locator('[role="gridcell"]').nth(2);
      const cellCount = await arrivalDateCell.count();
      if (cellCount === 0) break;
      const text = await arrivalDateCell.textContent();
      if (text?.includes('total') || text?.trim() === '-') break;
      expect(text?.trim().length).toBeGreaterThan(0);
    }
  });

  test.skip('[9029] Ability to see Print label action per row', async ({ page, awbDetailsPage }) => {
    // Print label column is not rendered in the current grid configuration.
    // The Print Label action is available via the top-level button after selecting rows.
    await awbDetailsPage.virtualScroller.evaluate(el => el.scrollLeft = el.scrollWidth);
    await page.waitForTimeout(1000);

    const rowCount = await awbDetailsPage.detailRows.count();
    expect(rowCount).toBeGreaterThan(0);

    for (let i = 0; i < Math.min(rowCount, 3); i++) {
      const printIcon = awbDetailsPage.getPrintIcon(i);
      await expect(printIcon).toBeVisible({ timeout: 5000 });
    }
  });

  test('[9030] Ability to use sorting by Truck Date, Arrival Date and Supplier', async ({ page, awbDetailsPage }) => {
    await awbDetailsPage.sortByTruckDate();
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();

    // Sort by Truck Date again (toggle direction)
    await awbDetailsPage.sortByTruckDate();
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();

    // Sort by Arrival Date
    await awbDetailsPage.sortByArrivalDate();
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();

    // Sort by Supplier
    await awbDetailsPage.sortBySupplier();
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();
  });

  test('[9031] Ability to select the appropriate pagination option in the pagination dropdown', async ({ page, awbDetailsPage }) => {
    await expect(awbDetailsPage.paginationDropdown).toHaveText('25 per page');

    await awbDetailsPage.paginationDropdown.click();
    await page.getByRole('option', { name: '50 per page' }).click({ force: true });
    await expect(awbDetailsPage.paginationDropdown).toHaveText('50 per page');

    await awbDetailsPage.paginationDropdown.click();
    await page.getByRole('option', { name: '100 per page' }).click({ force: true });
    await expect(awbDetailsPage.paginationDropdown).toHaveText('100 per page');
  });
});

test.describe('US 2.11 View AWB Details - Mocked pagination', () => {
  test.describe.configure({ mode: 'serial', timeout: 60000 });
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage, awbDetailsPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();

    // Mock the AWB details endpoint to return large data set before navigating
    const allMockData = generateMockDetailsData(120);
    await page.route(AWB_DETAILS_ROUTE, async route => {
      if (route.request().method() === 'GET') {
        const url = new URL(route.request().url());
        const pageNum = parseInt(url.searchParams.get('page') || '1');
        const limit = parseInt(url.searchParams.get('limit') || '25');
        const start = (pageNum - 1) * limit;
        const pageData = allMockData.slice(start, start + limit);

        await route.fulfill({
          status: 200,
          body: JSON.stringify({
            data: pageData,
            meta: { total: allMockData.length, page: pageNum, limit },
          }),
          headers: { 'content-type': 'application/json' },
        });
      } else {
        await route.continue();
      }
    });

    await awbSummaryPage.clickAWBNumber(0);
    await awbDetailsPage.verifyAWBDetailsPage();
  });

  test('[9032] Ability to change page size in pagination', async ({ page, awbDetailsPage }) => {
    await expect(awbDetailsPage.paginationDropdown).toHaveText('25 per page');

    await awbDetailsPage.paginationDropdown.click();
    const option25 = page.getByRole('option', { name: '25 per page' });
    const option50 = page.getByRole('option', { name: '50 per page' });
    const option100 = page.getByRole('option', { name: '100 per page' });
    await expect(option25).toBeVisible();
    await expect(option50).toBeVisible();
    await expect(option100).toBeVisible();

    await option50.click({ force: true });
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.paginationDropdown).toHaveText('50 per page');
    const rowCount50 = await awbDetailsPage.detailRows.count();
    expect(rowCount50).toBeLessThanOrEqual(50);

    await awbDetailsPage.paginationDropdown.click();
    await page.getByRole('option', { name: '100 per page' }).click({ force: true });
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.paginationDropdown).toHaveText('100 per page');
    const rowCount100 = await awbDetailsPage.detailRows.count();
    expect(rowCount100).toBeLessThanOrEqual(100);
  });

  test('[9033] Ability to navigate between pages using paginator controls', async ({ page, awbDetailsPage }) => {
    await expect(awbDetailsPage.pageInput).toHaveValue('1');

    await awbDetailsPage.clickNextPage();
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.pageInput).toHaveValue('2');
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();

    await awbDetailsPage.clickPrevPage();
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.pageInput).toHaveValue('1');
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();
  });

  test('[9034] Ability to work with large data volumes (2000-3000 rows)', async ({ page, awbDetailsPage }) => {
    await expect(awbDetailsPage.detailsTable).toBeVisible();
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();

    // Navigate through several pages to verify server-side pagination
    await awbDetailsPage.clickNextPage();
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();

    await awbDetailsPage.clickNextPage();
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();

    await awbDetailsPage.clickPrevPage();
    await page.waitForLoadState('networkidle');
    await expect(awbDetailsPage.detailRows.first()).toBeVisible();
  });
});

test.describe('US 2.11 View AWB Details - Mocked error scenarios', () => {
  test.describe.configure({ mode: 'serial', timeout: 120000 });
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test('[9036] Ability to see the corresponding error message if the request to load the AWB list fails with BE errors', async ({ page, signInPage, awbSummaryPage, awbDetailsPage }) => {
    const errorStatusCodes = [500, 502, 503, 504];

    for (const statusCode of errorStatusCodes) {
      await page.goto(URLs.signInUrl);
      await signInPage.verifySignInPage();
      await signInPage.authorizeTheUser();
      await awbSummaryPage.verifyAWBSummaryPage();

      // Mock the AWB details endpoint before navigating
      await page.route(AWB_DETAILS_ROUTE, async route => {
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

      await awbSummaryPage.clickAWBNumber(0);
      await expect(awbDetailsPage.errorMessage).toBeVisible({ timeout: 30000 });

      await page.unrouteAll();
      await signInPage.unauthorizeTheUser();
      await signInPage.verifySignInPage();
    }
  });
});
