import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

const AWB_LOGISTICS_ROUTE_ANY = '**/awb/logistics?**';

const API_BASE_URL = 'https://api.wms-stg.rosaprima.com';
const API_KEY = '89f0f346-2e97-4952-a46e-9392ed64332f';
const API_HEADERS = {
  'accept': 'application/json',
  'x-api-key': API_KEY,
  'Content-Type': 'application/json',
};

async function createMasterAWB(suffix: string): Promise<void> {
  const ts = Date.now();
  const response = await fetch(`${API_BASE_URL}/integration/master-awb`, {
    method: 'POST',
    headers: API_HEADERS,
    body: JSON.stringify({
      masterAwbNumber: `PG${ts}${suffix}`,
      description: 'Pagination test AWB',
      shippingDate: '2040-01-01',
      arrivalDate: '2040-01-02',
      status: 'CREATED',
      cargoAgency: { name: 'Cargo Agency', airlineCode: 'CA' },
      origin: { name: 'New York', code: 'NY' },
      destination: { name: 'Los Angeles', code: 'LA' },
      fbe: 10,
      houseAwbs: [
        {
          hawbNumber: `HW${ts}${suffix}`,
          issuedBy: 'Auto Test',
          hawbDescription: 'Pagination HAWB',
          boxes: [
            {
              barCode: `PT${ts}${suffix}`,
              boxType: 'Standard',
              productName: 'Test Product',
              productId: `PROD-${suffix}`,
              weight: 5,
              fbe: 5,
              supplier: 'TestSupplier',
              brand: 'TestBrand',
              oldestBunchDate: '2026-01-15',
              status: { name: 'Farm_Shipped', code: 'FS', description: 'Farm Shipped' },
              boxAllocation: {
                soNumber: `SO${ts}${suffix}`,
                account: 'TestAccount',
                truckDate: '2024-01-01',
                via: 'Air',
                salesOrderDetail: '195618bc-114f-4bdd-a7aa-bd0dbf0ff823',
              },
            },
          ],
        },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error(`Failed to create AWB ${suffix}: ${response.status}`);
  }
}

test.describe('US 2.3 View AWB Summary List', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
  });

  test('[8959] Ability to see the corresponding AWB list on the AWB Summary page', async ({ awbSummaryPage }) => {
    await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();
  });

  test.skip('[8960] Ability to sort the AWB list by the Ship Date from the oldest to the newest', async ({ page, awbSummaryPage }) => {
    await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();

    const firstDateBefore = await awbSummaryPage.shipDateCells.first().textContent();

    await awbSummaryPage.clickShipDateSort();
    await page.waitForLoadState('networkidle');

    const firstDateAfter = await awbSummaryPage.shipDateCells.first().textContent();
    expect(firstDateAfter).not.toBe(firstDateBefore);
  });

  test('[8961] Ability to see the first SO number and "+N" indicator if the received AWB has multiple Sales Orders', async ({ page, awbSummaryPage }) => {
    // Create a master AWB with a box that has one SO number
    const masterAwbResponse = await page.request.post(`${API_BASE_URL}/integration/master-awb`, {
      headers: API_HEADERS,
      data: {
        masterAwbNumber: `TEST${Date.now()}`,
        description: 'Master AWB for multi-SO test',
        shippingDate: '2040-01-01',
        arrivalDate: '2040-01-02',
        status: 'CREATED',
        cargoAgency: { name: 'Cargo Agency', airlineCode: 'CA' },
        origin: { name: 'New York', code: 'NY' },
        destination: { name: 'Los Angeles', code: 'LA' },
        fbe: 123,
        houseAwbs: [
          {
            hawbNumber: `HAWB${Date.now()}A`,
            issuedBy: 'John Doe',
            hawbDescription: 'House AWB 1',
            boxes: [
              {
                barCode: `PT${Date.now()}A`,
                boxType: 'Type A',
                snapshotTime: '2024-01-01T00:00:00Z',
                productName: 'Product A',
                productId: 'PROD-A-001',
                status: { name: 'Farm_Shipped', code: 'FS', description: 'Farm Shipped' },
                supplier: 'Supplier1',
                brand: 'Brand1',
                weight: 10,
                oldestBunchDate: '2026-01-15',
                fbe: 100,
                boxAllocation: {
                  soNumber: `SO${Date.now()}A`,
                  account: 'Account1',
                  truckDate: '2024-01-01',
                  via: 'Cross-docking',
                  salesOrderDetail: '195618bc-114f-4bdd-a7aa-bd0dbf0ff823',
                  consigneeId: 'CONSIGNEE-001',
                  carrierId: '195618bc-114f-4bdd-a7aa-bd0dbf0ff823',
                  locationId: 'f47dd498-34b0-4522-b18e-281d58ae49ad',
                },
              },
            ],
          },
        ],
      },
    });
    expect(masterAwbResponse.ok()).toBeTruthy();
    const masterAwb = await masterAwbResponse.json();
    const awbId = masterAwb.data.id;

    // Add a second house AWB with a different SO number to the same master AWB
    const houseAwbResponse = await page.request.post(`${API_BASE_URL}/integration/house-awb/${awbId}`, {
      headers: API_HEADERS,
      data: {
        hawbNumber: `HAWB${Date.now()}B`,
        issuedBy: 'John Doe',
        hawbDescription: 'House AWB 2',
        boxes: [
          {
            barCode: `PT${Date.now()}B`,
            boxType: 'Standard',
            productName: 'White Roses',
            productId: 'ROSE-001',
            weight: 15.5,
            fbe: 15.5,
            supplier: 'Farm ABC',
            brand: 'GOLD Roses',
            oldestBunchDate: '2025-01-01',
            status: { name: 'Farm_Shipped', code: 'FS', description: 'Box is in transit.' },
            boxAllocation: {
              soNumber: `SO${Date.now()}B`,
              account: 'Account2',
              truckDate: '2024-01-20',
              via: 'Air',
              salesOrderDetail: '9be26284-0ac8-46aa-8bdf-dd75398258a6',
            },
          },
        ],
      },
    });
    expect(houseAwbResponse.ok()).toBeTruthy();

    // Reload the page to pick up the newly created AWB
    await page.reload({ waitUntil: 'networkidle' });
    await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();
    await expect(awbSummaryPage.soNumberPlusNChip).toBeVisible();
  });

  test('[8963] Ability to see the full list of the SO numbers when the user clicks the "+N" indicator', async ({ awbSummaryPage }) => {
    await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();

    await awbSummaryPage.soNumberPlusNChip.click();
    await expect(awbSummaryPage.soNumberPopover).toBeVisible();
  });

  test('[8964] Ability to close the opened full list of the SO numbers via [x] button', async ({ awbSummaryPage }) => {
    await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();

    await awbSummaryPage.soNumberPlusNChip.click();
    await expect(awbSummaryPage.soNumberPopover).toBeVisible();

    const closeButton = awbSummaryPage.soNumberPopover.locator('button').first();
    await closeButton.click();

    await expect(awbSummaryPage.soNumberPopover).not.toBeVisible();
  });

  test('[8965] Ability to scroll the AWB list horizontally', async ({ awbSummaryPage }) => {
    await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();

    await expect(awbSummaryPage.virtualScroller).toBeVisible();

    const scrollWidth = await awbSummaryPage.virtualScroller.evaluate(el => el.scrollWidth);
    const clientWidth = await awbSummaryPage.virtualScroller.evaluate(el => el.clientWidth);
    expect(scrollWidth).toBeGreaterThan(clientWidth);

    await awbSummaryPage.virtualScroller.evaluate(el => el.scrollLeft = 200);
    const scrollLeft = await awbSummaryPage.virtualScroller.evaluate(el => el.scrollLeft);
    expect(scrollLeft).toBeGreaterThan(0);
  });

  test('[8966] Ability to see the list of the supported pagination options', async ({ awbSummaryPage }) => {
    await expect(awbSummaryPage.paginationDropdown).toHaveText('10 per page');

    await awbSummaryPage.openPaginationDropdown();

    await expect(awbSummaryPage.paginationOption10).toBeVisible();
    await expect(awbSummaryPage.paginationOption25).toBeVisible();
    await expect(awbSummaryPage.paginationOption50).toBeVisible();
    await expect(awbSummaryPage.paginationOption100).toBeVisible();
  });

  test('[8967] Ability to select the appropriate pagination option in the pagination dropdown', async ({ page, awbSummaryPage }) => {
    await expect(awbSummaryPage.paginationDropdown).toHaveText('10 per page');

    await awbSummaryPage.selectPaginationOption('25 per page');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.paginationDropdown).toHaveText('25 per page');

    await awbSummaryPage.selectPaginationOption('50 per page');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.paginationDropdown).toHaveText('50 per page');

    await awbSummaryPage.selectPaginationOption('100 per page');
    await page.waitForLoadState('networkidle');
    await expect(awbSummaryPage.paginationDropdown).toHaveText('100 per page');
  });

  test.describe('Pagination navigation', () => {
    test.beforeAll(async () => {
      // Ensure there are enough AWBs for multiple pages (>10 with "10 per page")
      const promises = [];
      for (let i = 0; i < 11; i++) {
        promises.push(createMasterAWB(`P${i}`));
      }
      await Promise.all(promises);
    });

    test('[8968] Ability to navigate across pages via right/left arrows', async ({ page, awbSummaryPage }) => {
      await page.reload({ waitUntil: 'networkidle' });
      await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();

      await awbSummaryPage.clickNextPage();
      await page.waitForLoadState('networkidle');
      await expect(awbSummaryPage.pageInput).toHaveValue('2');

      await awbSummaryPage.clickPrevPage();
      await page.waitForLoadState('networkidle');
      await expect(awbSummaryPage.pageInput).toHaveValue('1');
    });

    test('[8975] Ability to navigate across pages via entering page number in the input', async ({ page, awbSummaryPage }) => {
      await page.reload({ waitUntil: 'networkidle' });
      await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();

      await awbSummaryPage.enterPageNumber('3');
      await page.waitForLoadState('networkidle');
      await expect(awbSummaryPage.pageInput).toHaveValue('3');
    });

    test('[8976] Ability to navigate across pages via double arrows', async ({ page, awbSummaryPage }) => {
      await page.reload({ waitUntil: 'networkidle' });
      await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();

      await awbSummaryPage.clickLastPage();
      await page.waitForLoadState('networkidle');

      await awbSummaryPage.clickFirstPage();
      await page.waitForLoadState('networkidle');
      await expect(awbSummaryPage.pageInput).toHaveValue('1');

      for (let i = 0; i < 3; i++) {
        await awbSummaryPage.clickNextPage();
        await page.waitForLoadState('networkidle');
      }

      await awbSummaryPage.clickLastPage();
      await page.waitForLoadState('networkidle');

      for (let i = 0; i < 3; i++) {
        await awbSummaryPage.clickPrevPage();
        await page.waitForLoadState('networkidle');
      }

      await awbSummaryPage.clickFirstPage();
      await page.waitForLoadState('networkidle');
      await expect(awbSummaryPage.pageInput).toHaveValue('1');
    });

    test('[8977] Ability to be redirected to the first page if the user enters "0" in the page input', async ({ page, awbSummaryPage }) => {
      await page.reload({ waitUntil: 'networkidle' });
      await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();

      await awbSummaryPage.clickNextPage();
      await page.waitForLoadState('networkidle');
      await expect(awbSummaryPage.pageInput).toHaveValue('2');

      await awbSummaryPage.enterPageNumber('0');
      await page.waitForLoadState('networkidle');
      await expect(awbSummaryPage.pageInput).toHaveValue('1');
    });
  });

  test('[8978] Ability to be redirected to the last page if the user enters page number more than exist', async ({ page, awbSummaryPage }) => {
    await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();

    await awbSummaryPage.enterPageNumber('9999');
    await page.waitForLoadState('networkidle');

    const pageValue = await awbSummaryPage.pageInput.inputValue();
    expect(Number(pageValue)).toBeGreaterThan(0);
    expect(Number(pageValue)).toBeLessThan(9999);
  });
});

test.describe('US 2.3 View AWB Summary List - Mocked scenarios', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.skip('[8969] Ability to see the corresponding notification message in case there are no AWB items in the list', async ({ page, signInPage, awbSummaryPage }) => {
    await page.route(AWB_LOGISTICS_ROUTE_ANY, async route => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify([]),
          headers: { 'content-type': 'application/json' },
        });
      } else {
        await route.continue();
      }
    });

    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();

    await expect(awbSummaryPage.noResultsMessage).toBeVisible({ timeout: 10000 });
  });

  test('[8970] Ability to see the corresponding error message in case Atlas API to get AWB list is unavailable', async ({ page, signInPage, awbSummaryPage }) => {
    test.setTimeout(180000); // 3 minutes — loops through 5 error codes with login/logout each
    const errorStatusCodes = [500, 502, 503, 400, 404];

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
      await page.goto(URLs.signInUrl);
      await signInPage.verifySignInPage();
      await signInPage.authorizeTheUser();
      await page.waitForURL('**/awb-summary**', { timeout: 30000 });
      await awbSummaryPage.verifyAWBSummaryPage();

      await expect(awbSummaryPage.errorMessage).toBeVisible({ timeout: 50000 });
  
      await signInPage.unauthorizeTheUser();
      await signInPage.verifySignInPage();
      await page.unrouteAll();
    }
  });

  test('[8971] Ability to resend the GET/logistics requests when the user clicks the "Refresh" button', async ({ page, signInPage, awbSummaryPage }) => {
    await page.route(AWB_LOGISTICS_ROUTE_ANY, async route => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Server Error' }),
          headers: { 'content-type': 'application/json' },
        });
      } else {
        await route.continue();
      }
    });

    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();

    await expect(awbSummaryPage.errorMessage).toBeVisible();
    await expect(awbSummaryPage.refreshPageButton).toBeVisible();

    await page.unrouteAll();

    await awbSummaryPage.clickRefreshPage();
    await page.waitForLoadState('networkidle');

    await awbSummaryPage.verifyDefaultElementsOnAWBSummaryPage();
  });
});
