import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

const AWB_LOGISTICS_ROUTE_ANY = '**/awb/logistics?**';

test.describe('US 2.4 Filter AWB Summary', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
  });

  test('[8982] Ability to open the Filter panel by clicking the Filter button', async ({ filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.verifyFilterPanelIsOpen();
    await filterPanelPage.verifyAllAccordionsPresented();
    await filterPanelPage.verifyFilterPanelButtons();
  });

  test('[8983] Ability to close the Filter panel by clicking the [x] button', async ({ filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.verifyFilterPanelIsOpen();

    await filterPanelPage.closeFilterPanel();
    await filterPanelPage.verifyFilterPanelIsClosed();
  });

  test('[8984] Ability to open option accordions in the Filter panel', async ({ filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.verifyFilterPanelIsOpen();

    // Open Airline accordion and verify checkboxes
    await filterPanelPage.openAccordion(filterPanelPage.airlineAccordion);
    const airlineCheckboxes = filterPanelPage.getAccordionCheckboxes('Airline');
    await expect(airlineCheckboxes.first()).toBeVisible();

    // Open Location accordion and verify checkboxes
    await filterPanelPage.openAccordion(filterPanelPage.locationAccordion);
    const locationCheckboxes = filterPanelPage.getAccordionCheckboxes('Location');
    await expect(locationCheckboxes.first()).toBeVisible();

    // Open Ship Date accordion and verify From/To date inputs
    await filterPanelPage.openAccordion(filterPanelPage.shipDateAccordion);
    await expect(filterPanelPage.shipDateFromLabel).toBeVisible();
    await expect(filterPanelPage.shipDateToLabel).toBeVisible();

    // Open SO Number accordion and verify input and Add button
    await filterPanelPage.openAccordion(filterPanelPage.soNumberAccordion);
    await expect(filterPanelPage.soNumberInput).toBeVisible();
    await expect(filterPanelPage.soNumberAddButton).toBeVisible();

    // Open Ship Via accordion and verify checkboxes
    await filterPanelPage.openAccordion(filterPanelPage.shipViaAccordion);
    const shipViaCheckboxes = filterPanelPage.getAccordionCheckboxes('Ship Via');
    await expect(shipViaCheckboxes.first()).toBeVisible();
  });

  test('[8985] Ability to apply a single Airline filter', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.airlineAccordion);
    const airlineCheckboxes = filterPanelPage.getAccordionCheckboxes('Airline');
    await airlineCheckboxes.first().check();
    await expect(airlineCheckboxes.first()).toBeChecked();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();
  });

  test('[8986] Ability to apply a single Location filter', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.locationAccordion);
    const locationCheckboxes = filterPanelPage.getAccordionCheckboxes('Location');
    await locationCheckboxes.first().check();
    await expect(locationCheckboxes.first()).toBeChecked();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();
  });

  test('[8987] Ability to apply a single Ship Date filter', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.shipDateAccordion);
    await expect(filterPanelPage.shipDateFromLabel).toBeVisible();
    await expect(filterPanelPage.shipDateToLabel).toBeVisible();

    // Select "From" date via datepicker
    await filterPanelPage.shipDateFromDatepickerButton.click();
    await expect(filterPanelPage.datepicker).toBeVisible();
    await filterPanelPage.datepicker.getByRole('gridcell', { name: '1' }).first().click();

    // Select "To" date via datepicker
    await filterPanelPage.shipDateToDatepickerButton.click();
    await expect(filterPanelPage.datepicker).toBeVisible();
    await filterPanelPage.datepicker.getByRole('gridcell', { name: '28' }).first().click();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();
  });

  test('[8988] Ability to apply a single SO Number filter', async ({ page, filterPanelPage }) => {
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

    // Verify partial SO Number returns no results
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.openAccordion(filterPanelPage.soNumberAccordion);
    await expect(filterPanelPage.soNumberAddButton).toBeDisabled();
    await filterPanelPage.enterSONumber('123');
    await expect(filterPanelPage.soNumberAddButton).toBeEnabled();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await expect(filterPanelPage.noResultsMessage).toBeVisible();

    // Verify multiple SO Numbers
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.openAccordion(filterPanelPage.soNumberAccordion);
    await filterPanelPage.addSONumber('11111');
    await filterPanelPage.addSONumber('22222');
    await filterPanelPage.addSONumber('33333');

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
  });

  test('[8989] Ability to apply a single Ship Via filter', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.shipViaAccordion);
    const shipViaCheckboxes = filterPanelPage.getAccordionCheckboxes('Ship Via');
    // Skip "All" checkbox (first), select first actual option
    await shipViaCheckboxes.nth(1).check();
    await expect(shipViaCheckboxes.nth(1)).toBeChecked();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();
    await expect(filterPanelPage.appliedFilterChips.first()).toBeVisible();
  });

  test('[8990] Ability to apply multiple filters', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    // Select Airline option
    await filterPanelPage.openAccordion(filterPanelPage.airlineAccordion);
    await filterPanelPage.getAccordionCheckboxes('Airline').first().check();

    // Select Location option
    await filterPanelPage.openAccordion(filterPanelPage.locationAccordion);
    await filterPanelPage.getAccordionCheckboxes('Location').first().check();

    // Select Ship Date period
    await filterPanelPage.openAccordion(filterPanelPage.shipDateAccordion);
    await filterPanelPage.shipDateFromDatepickerButton.click();
    await filterPanelPage.datepicker.getByRole('gridcell', { name: '1' }).first().click();
    await filterPanelPage.shipDateToDatepickerButton.click();
    await filterPanelPage.datepicker.getByRole('gridcell', { name: '28' }).first().click();

    // Add SO Number
    await filterPanelPage.openAccordion(filterPanelPage.soNumberAccordion);
    await filterPanelPage.addSONumber('12345');

    // Select Ship Via option (skip "All", pick first real option)
    await filterPanelPage.openAccordion(filterPanelPage.shipViaAccordion);
    await filterPanelPage.getAccordionCheckboxes('Ship Via').nth(1).check();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();

    const chipCount = await filterPanelPage.appliedFilterChips.count();
    expect(chipCount).toBeGreaterThanOrEqual(3);
  });

  test('[8991] Ability to reset all selected filters by clicking the "Reset All" button', async ({ page, filterPanelPage, awbSummaryPage }) => {
    await filterPanelPage.openFilterPanel();

    // Select options from multiple accordions
    await filterPanelPage.openAccordion(filterPanelPage.airlineAccordion);
    await filterPanelPage.getAccordionCheckboxes('Airline').first().check();

    await filterPanelPage.openAccordion(filterPanelPage.locationAccordion);
    await filterPanelPage.getAccordionCheckboxes('Location').first().check();

    await filterPanelPage.resetAllFilters();
    await page.waitForLoadState('networkidle');
    await filterPanelPage.verifyFilterPanelIsClosed();

    await expect(filterPanelPage.appliedFilterChips).toHaveCount(0);
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();
  });

  test('[8992] Ability to clear the applied filters', async ({ page, filterPanelPage, awbSummaryPage }) => {
    // Apply filters first
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.airlineAccordion);
    await filterPanelPage.getAccordionCheckboxes('Airline').first().check();

    await filterPanelPage.openAccordion(filterPanelPage.locationAccordion);
    await filterPanelPage.getAccordionCheckboxes('Location').first().check();

    // Reset all inside filter panel
    await filterPanelPage.resetAllFilters();
    await page.waitForLoadState('networkidle');

    // Apply filters again
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.openAccordion(filterPanelPage.airlineAccordion);
    await filterPanelPage.getAccordionCheckboxes('Airline').first().check();

    await filterPanelPage.openAccordion(filterPanelPage.locationAccordion);
    await filterPanelPage.getAccordionCheckboxes('Location').first().check();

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
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();
  });

  test('[9000] Ability to select options in the Ship Via filter via the All button', async ({ filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.shipViaAccordion);

    const checkboxes = filterPanelPage.getAccordionCheckboxes('Ship Via');
    const allCheckbox = checkboxes.first(); // "All" checkbox
    const optionCount = await checkboxes.count();

    // Verify all checkboxes are initially unchecked
    for (let i = 0; i < optionCount; i++) {
      await expect(checkboxes.nth(i)).not.toBeChecked();
    }

    // Check "All" checkbox - all options should be checked
    await allCheckbox.check();
    for (let i = 0; i < optionCount; i++) {
      await expect(checkboxes.nth(i)).toBeChecked();
    }

    // Uncheck "All" checkbox - all options should be unchecked
    await allCheckbox.uncheck();
    for (let i = 0; i < optionCount; i++) {
      await expect(checkboxes.nth(i)).not.toBeChecked();
    }

    // Check a single option - "All" should show indeterminate ("-" inside)
    await checkboxes.nth(1).check();
    await expect(checkboxes.nth(1)).toBeChecked();

    // Check all remaining option checkboxes one by one
    for (let i = 2; i < optionCount; i++) {
      await checkboxes.nth(i).check();
    }
    // All individual options are checked
    for (let i = 1; i < optionCount; i++) {
      await expect(checkboxes.nth(i)).toBeChecked();
    }

    // Uncheck a single option by clicking it
    await checkboxes.nth(1).click();
    await expect(checkboxes.nth(1)).not.toBeChecked();
  });

  test('[9001] No possibility to enter the Ship Date manually', async ({ filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.shipDateAccordion);

    // Verify the "From" and "To" spinbuttons are present but readonly
    // Try typing into the Month spinbutton - value should not change from placeholder
    const fromMonth = filterPanelPage.shipDateFromMonthSpinbutton;
    const toMonth = filterPanelPage.shipDateToMonthSpinbutton;

    await expect(fromMonth).toBeVisible();
    await expect(toMonth).toBeVisible();

    // Attempt to type a date manually - it should not be accepted
    const fromMonthBefore = await fromMonth.textContent();
    await fromMonth.click();
    await fromMonth.pressSequentially('12');
    const fromMonthAfter = await fromMonth.textContent();
    expect(fromMonthAfter).toBe(fromMonthBefore);
  });

  test('[9002] Ability to see disabled dates in the Ship Date datepickers to prevent selecting the "From" date > "To" date', async ({ page, filterPanelPage }) => {
    await filterPanelPage.openFilterPanel();

    await filterPanelPage.openAccordion(filterPanelPage.shipDateAccordion);

    // Select a "From" date (the 15th)
    await filterPanelPage.shipDateFromDatepickerButton.click();
    await expect(filterPanelPage.datepicker).toBeVisible();
    await filterPanelPage.datepicker.getByRole('gridcell', { name: '15' }).first().click();

    // Open "To" datepicker and verify dates before 15th are disabled
    await filterPanelPage.shipDateToDatepickerButton.click();
    await expect(filterPanelPage.datepicker).toBeVisible();

    const disabledDayBefore = filterPanelPage.datepicker.getByRole('gridcell', { name: '10' }).first();
    await expect(disabledDayBefore).toHaveAttribute('disabled', '');

    // Dismiss the To datepicker and reset filters
    await page.keyboard.press('Escape');
    await filterPanelPage.resetAllFilters();
    await page.waitForLoadState('networkidle');

    // Re-open filter panel for the reverse test
    await filterPanelPage.openFilterPanel();
    await filterPanelPage.openAccordion(filterPanelPage.shipDateAccordion);
    await expect(filterPanelPage.shipDateToDatepickerButton).toBeVisible();

    // Select a "To" date (the 20th)
    await filterPanelPage.shipDateToDatepickerButton.click();
    await expect(filterPanelPage.datepicker).toBeVisible();
    await page.waitForTimeout(300);
    await filterPanelPage.datepicker.getByRole('gridcell', { name: '20' }).first().click({ force: true });

    // Open "From" datepicker and verify dates after 20th are disabled
    await filterPanelPage.shipDateFromDatepickerButton.click();
    await expect(filterPanelPage.datepicker).toBeVisible();

    const disabledDayAfter = filterPanelPage.datepicker.getByRole('gridcell', { name: '25' }).first();
    await expect(disabledDayAfter).toHaveAttribute('disabled', '');
  });

  test('[8998] Ability to see the corresponding notification message if applied filters return no results', async ({ page, filterPanelPage }) => {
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

test.describe('US 2.4 Filter AWB Summary - Mocked scenarios', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test('[8999] Ability to see the corresponding error message if Atlas API returns an error', async ({ page, signInPage, awbSummaryPage, filterPanelPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();

    // Mock the filter API to return an error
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

    await filterPanelPage.openFilterPanel();
    await filterPanelPage.openAccordion(filterPanelPage.airlineAccordion);
    await filterPanelPage.getAccordionCheckboxes('Airline').first().check();

    await filterPanelPage.applyFilters();
    await page.waitForLoadState('networkidle');

    await expect(filterPanelPage.errorMessage).toBeVisible({ timeout: 30000 });
    await expect(filterPanelPage.refreshPageButton).toBeVisible();
  });
});
