import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

const AWB_DETAILS_ROUTE = '**/awb/details?**';

test.describe('US 2.12 Filter AWB Details', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage, awbDetailsPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await expect(awbSummaryPage.awbRows.first()).toBeVisible({ timeout: 15000 });
    await awbSummaryPage.clickAWBNumber(0);
    await awbDetailsPage.verifyAWBDetailsPage();
    await page.waitForLoadState('networkidle');
  });

  test('[9051] Ability to open Filters panel using Filter button on AWB Details page', async ({ filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.verifyFilterPanelIsOpen();
    await filterPanelPage.verifyAWBDetailsAccordionsPresented();
    await filterPanelPage.verifyFilterPanelButtons();
  });

  test('[9052] Ability to close the Filter panel by clicking the [x] button', async ({ filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.verifyFilterPanelIsOpen();

    await filterPanelPage.closeFilterPanel();
    await filterPanelPage.verifyFilterPanelIsClosed();
  });

  test('[9053] Ability to open option accordions in the Filter pane', async ({ filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.verifyFilterPanelIsOpen();

    // Open Supplier accordion and verify checkboxes
    await filterPanelPage.openAccordion(filterPanelPage.supplierAccordion);
    const supplierCheckboxes = filterPanelPage.getAccordionCheckboxes('Suppliers');
    await expect(supplierCheckboxes.first()).toBeVisible();

    // Open Brand accordion and verify checkboxes
    await filterPanelPage.openAccordion(filterPanelPage.brandAccordion);
    const brandCheckboxes = filterPanelPage.getAccordionCheckboxes('Brands');
    await expect(brandCheckboxes.first()).toBeVisible();

    // Open SO Number accordion and verify input and Add button
    await filterPanelPage.openAccordion(filterPanelPage.soNumberAccordion);
    await expect(filterPanelPage.soNumberInput).toBeVisible();
    await expect(filterPanelPage.soNumberAddButton).toBeVisible();

    // Open Account accordion — checkboxes appear only after typing 3+ chars
    await filterPanelPage.openAccordion(filterPanelPage.accountAccordion);
    await expect(filterPanelPage.accountSearchInput).toBeVisible();
    await filterPanelPage.searchAccount('acc');
    const accountCheckboxes = filterPanelPage.getAccordionCheckboxes('Accounts');
    await expect(accountCheckboxes.first()).toBeVisible({ timeout: 10000 });

    // Open Product accordion — checkboxes appear only after typing 3+ chars
    await filterPanelPage.openAccordion(filterPanelPage.productAccordion);
    await expect(filterPanelPage.productSearchInput).toBeVisible();
    await filterPanelPage.searchProduct('ros');
    const productCheckboxes = filterPanelPage.getAccordionCheckboxes('Products');
    await expect(productCheckboxes.first()).toBeVisible({ timeout: 10000 });

    // Open Box Type accordion and verify checkboxes
    await filterPanelPage.openAccordion(filterPanelPage.boxTypeAccordion);
    const boxTypeCheckboxes = filterPanelPage.getAccordionCheckboxes('Box Types');
    await expect(boxTypeCheckboxes.first()).toBeVisible();
  });

  test('[9054] Ability to apply a single Supplier filter', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.supplierAccordion);
    const supplierCheckboxes = filterPanelPage.getAccordionCheckboxes('Suppliers');
    await supplierCheckboxes.first().check();
    await expect(supplierCheckboxes.first()).toBeChecked();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();
  });

  test('[9055] Ability to apply a single Brand filter', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.brandAccordion);
    const brandCheckboxes = filterPanelPage.getAccordionCheckboxes('Brands');
    await brandCheckboxes.first().check();
    await expect(brandCheckboxes.first()).toBeChecked();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();
  });

  test('[9056] Ability to apply a single SO Number filter', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.soNumberAccordion);
    await expect(filterPanelPage.soNumberInput).toBeVisible();
    await expect(filterPanelPage.soNumberAddButton).toBeDisabled();

    // Enter SO Number and add
    await filterPanelPage.enterSONumber('12345');
    await expect(filterPanelPage.soNumberAddButton).toBeEnabled();
    await filterPanelPage.clickAddSONumber();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();

    // Verify partial SO Number works
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.openAccordion(filterPanelPage.soNumberAccordion);
    await expect(filterPanelPage.soNumberAddButton).toBeDisabled();
    await filterPanelPage.enterSONumber('123');
    await expect(filterPanelPage.soNumberAddButton).toBeEnabled();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();

    // Verify multiple SO Numbers can be added
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.openAccordion(filterPanelPage.soNumberAccordion);
    await filterPanelPage.addSONumber('11111');
    await filterPanelPage.addSONumber('22222');
    await filterPanelPage.addSONumber('33333');

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
  });

  test('[9057] Ability to apply a single Account filter', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.accountAccordion);
    await expect(filterPanelPage.accountSearchInput).toBeVisible();

    // Type 1-2 characters — no checkboxes should appear
    await filterPanelPage.searchAccount('ab');
    await page.waitForTimeout(500);
    const accountCheckboxes = filterPanelPage.getAccordionCheckboxes('Accounts');
    await expect(accountCheckboxes).toHaveCount(0);

    // Type at least 3 characters for search to activate (case-insensitive)
    await filterPanelPage.searchAccount('acc');
    await expect(accountCheckboxes.first()).toBeVisible({ timeout: 10000 });

    // Select an account option
    await accountCheckboxes.first().check();
    await expect(accountCheckboxes.first()).toBeChecked();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();
  });

  test('[9058] Ability to apply a single Product filter', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.productAccordion);
    await expect(filterPanelPage.productSearchInput).toBeVisible();

    // Type 1-2 characters — no checkboxes should appear
    await filterPanelPage.searchProduct('ro');
    await page.waitForTimeout(500);
    const productCheckboxes = filterPanelPage.getAccordionCheckboxes('Products');
    await expect(productCheckboxes).toHaveCount(0);

    // Type at least 3 characters for search to activate (case-insensitive)
    await filterPanelPage.searchProduct('ros');
    await expect(productCheckboxes.first()).toBeVisible({ timeout: 10000 });

    // Select a product option
    await productCheckboxes.first().check();
    await expect(productCheckboxes.first()).toBeChecked();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();
  });

  test('[9059] Ability to apply a single Box Type filter', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.boxTypeAccordion);
    const boxTypeCheckboxes = filterPanelPage.getAccordionCheckboxes('Box Types');
    await boxTypeCheckboxes.first().check();
    await expect(boxTypeCheckboxes.first()).toBeChecked();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();
  });

  test('[9060] Ability to apply multiple filters', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    // Select Supplier option
    await filterPanelPage.openAccordion(filterPanelPage.supplierAccordion);
    await filterPanelPage.getAccordionCheckboxes('Suppliers').first().check();

    // Select Brand option
    await filterPanelPage.openAccordion(filterPanelPage.brandAccordion);
    await filterPanelPage.getAccordionCheckboxes('Brands').first().check();

    // Add SO Number
    await filterPanelPage.openAccordion(filterPanelPage.soNumberAccordion);
    await filterPanelPage.addSONumber('12345');

    // Select Account option (requires 3+ chars search)
    await filterPanelPage.openAccordion(filterPanelPage.accountAccordion);
    await filterPanelPage.searchAccount('acc');
    await expect(filterPanelPage.getAccordionCheckboxes('Accounts').first()).toBeVisible({ timeout: 10000 });
    await filterPanelPage.getAccordionCheckboxes('Accounts').first().check();

    // Select Product option (requires 3+ chars search)
    await filterPanelPage.openAccordion(filterPanelPage.productAccordion);
    await filterPanelPage.searchProduct('ros');
    await expect(filterPanelPage.getAccordionCheckboxes('Products').first()).toBeVisible({ timeout: 10000 });
    await filterPanelPage.getAccordionCheckboxes('Products').first().check();

    // Select Box Type option
    await filterPanelPage.openAccordion(filterPanelPage.boxTypeAccordion);
    await filterPanelPage.getAccordionCheckboxes('Box Types').first().check();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();

    const chipCount = await filterPanelPage.appliedFilterChips.count();
    expect(chipCount).toBeGreaterThanOrEqual(3);
  });

  test('[9061] Ability to reset all selected filters by clicking the "Reset All" button', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    // Select options from multiple accordions
    await filterPanelPage.openAccordion(filterPanelPage.supplierAccordion);
    await filterPanelPage.getAccordionCheckboxes('Suppliers').first().check();

    await filterPanelPage.openAccordion(filterPanelPage.brandAccordion);
    await filterPanelPage.getAccordionCheckboxes('Brands').first().check();

    await filterPanelPage.resetAllFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();

    await expect(filterPanelPage.appliedFilterChips).toHaveCount(0);
  });

  test('[9062] Ability to clear the applied filters', async ({ page, filterPanelPage }) => {
    // Apply filters first
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.supplierAccordion);
    await filterPanelPage.getAccordionCheckboxes('Suppliers').first().check();

    await filterPanelPage.openAccordion(filterPanelPage.brandAccordion);
    await filterPanelPage.getAccordionCheckboxes('Brands').first().check();

    // Reset all inside filter panel
    await filterPanelPage.resetAllFilters();
    await page.waitForLoadState('networkidle');

    // Apply filters again
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.openAccordion(filterPanelPage.supplierAccordion);
    await filterPanelPage.getAccordionCheckboxes('Suppliers').first().check();

    await filterPanelPage.openAccordion(filterPanelPage.brandAccordion);
    await filterPanelPage.getAccordionCheckboxes('Brands').first().check();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');

    const initialChipCount = await filterPanelPage.appliedFilterChips.count();
    expect(initialChipCount).toBeGreaterThan(0);

    // Remove filters one by one via [x] button on chips
    await filterPanelPage.removeAppliedFilterChip(0);
    await page.waitForLoadState('networkidle');

    const remainingChips = await filterPanelPage.appliedFilterChips.count();
    expect(remainingChips).toBeLessThan(initialChipCount);

    // Remove all remaining chips
    while (await filterPanelPage.appliedFilterChips.count() > 0) {
      await filterPanelPage.removeAppliedFilterChip(0);
      await page.waitForLoadState('networkidle');
    }

    await expect(filterPanelPage.appliedFilterChips).toHaveCount(0);
  });

  test('[9063] Ability to see the corresponding notification if no results found', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    // Enter a non-existing SO Number
    await filterPanelPage.openAccordion(filterPanelPage.soNumberAccordion);
    await filterPanelPage.addSONumber('NONEXISTENT99999');

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();

    await expect(filterPanelPage.noResultsMessage).toBeVisible();
  });
});

test.describe('US 2.12 Filter AWB Details - Mocked error scenarios', () => {
  test.describe.configure({ mode: 'serial', timeout: 120000 });
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test('[9064] Ability to see the corresponding error message if Atlas API returns an error when applying filters', async ({ page, signInPage, awbSummaryPage, awbDetailsPage, filterPanelPage }) => {
    const errorStatusCodes = [503, 502, 500, 504];

    for (const statusCode of errorStatusCodes) {
      await page.goto(URLs.signInUrl);
      await signInPage.verifySignInPage();
      await signInPage.authorizeTheUser();
      await awbSummaryPage.verifyAWBSummaryPage();
      await expect(awbSummaryPage.awbRows.first()).toBeVisible({ timeout: 15000 });
      await awbSummaryPage.clickAWBNumber(0);
      await awbDetailsPage.verifyAWBDetailsPage();

      // Mock the AWB details endpoint to return an error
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

      // Apply any filter to trigger the mocked request
      await filterPanelPage.openFilterPanel();
      await filterPanelPage.openAccordion(filterPanelPage.supplierAccordion);
      await filterPanelPage.getAccordionCheckboxes('Suppliers').first().check();
      await filterPanelPage.applyFilters();
      await page.waitForLoadState('networkidle');

      await expect(filterPanelPage.errorMessage).toBeVisible({ timeout: 30000 });
      await expect(filterPanelPage.refreshPageButton).toBeVisible();

      // Unroute and log out for next iteration
      await page.unrouteAll();
      await signInPage.unauthorizeTheUser();
      await signInPage.verifySignInPage();
    }

    // Verify recovery: after removing the mock, the page should load successfully
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await expect(awbSummaryPage.awbRows.first()).toBeVisible({ timeout: 15000 });
    await awbSummaryPage.clickAWBNumber(0);
    await awbDetailsPage.verifyAWBDetailsPage();
    await expect(awbDetailsPage.detailsTable).toBeVisible();
  });
});
