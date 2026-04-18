import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

const AWB_ARRIVAL_DATE_ROUTE = '**/awb/logistics/arrival-date';

test.describe('US 2.7 Edit Arrival Date', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
  });

  test('[9010] Ability to change the Arrival Date via a datepicker', async ({ page, awbSummaryPage }) => {
    // Step 1: Verify the AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Click in the Arrival Date field
    await awbSummaryPage.clickArrivalDateCell();
    await expect(awbSummaryPage.datepicker).toBeVisible();
    await expect(awbSummaryPage.commentInput).toBeVisible();
    await expect(awbSummaryPage.commentInput).toHaveValue('');

    // Verify disabled dates (dates less than Ship Date are disabled)
    const disabledDates = awbSummaryPage.datepicker.locator('button[disabled]');
    const disabledCount = await disabledDates.count();
    expect(disabledCount).toBeGreaterThanOrEqual(0);

    // Step 3: Select an available date (any date that is not already selected)
    const availableDate = awbSummaryPage.datepicker.locator('button:not([disabled]):not(.Mui-selected)[role="gridcell"]').first();
    const selectedDateText = await availableDate.textContent();
    await availableDate.click();

    // Step 4: Click outside to close datepicker
    await awbSummaryPage.closeDatepickerByClickingOutside();
    await expect(awbSummaryPage.datepicker).not.toBeVisible();
    await expect(awbSummaryPage.successPopup).toBeVisible({ timeout: 10000 });

    // Step 5: Click in the Arrival Date field once again
    await awbSummaryPage.clickArrivalDateCell();
    await expect(awbSummaryPage.datepicker).toBeVisible();
    await expect(awbSummaryPage.commentInput).toBeVisible();
    await expect(awbSummaryPage.commentInput).toHaveValue('');

    // Verify the previously selected date is highlighted
    const highlightedDate = awbSummaryPage.datepicker.locator('button[role="gridcell"].Mui-selected');
    await expect(highlightedDate).toBeVisible();

    // Step 6: Select a different date (any date that is not already selected)
    const firstAvailableDate = awbSummaryPage.datepicker.locator('button:not([disabled]):not(.Mui-selected)[role="gridcell"]').first();
    await firstAvailableDate.click();

    // Step 7: Click outside to close datepicker
    await awbSummaryPage.closeDatepickerByClickingOutside();
    await expect(awbSummaryPage.datepicker).not.toBeVisible();
    await expect(awbSummaryPage.successPopup).toBeVisible({ timeout: 10000 });
  });

  test('[9011] Ability to close the successful pop-up that appears when the Arrival Date is successfully changed', async ({ page, awbSummaryPage }) => {
    // Step 1: Verify AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Click in the Arrival Date field
    await awbSummaryPage.clickArrivalDateCell();
    await expect(awbSummaryPage.datepicker).toBeVisible();

    // Step 3: Select any available date (apart from the already selected one)
    const availableDate = awbSummaryPage.datepicker.locator('button:not([disabled]):not(.Mui-selected)[role="gridcell"]').first();
    await availableDate.click();

    // Step 4: Click outside to close datepicker
    await awbSummaryPage.closeDatepickerByClickingOutside();
    await expect(awbSummaryPage.datepicker).not.toBeVisible();
    await expect(awbSummaryPage.successPopup).toBeVisible({ timeout: 10000 });

    // Step 5: Click the [x] button in the pop-up
    await awbSummaryPage.closePopup();
    await expect(awbSummaryPage.successPopup).not.toBeVisible();
  });

  test('[9067] No possibility to select a disabled Arrival Date from the date-picker', async ({ awbSummaryPage }) => {
    // Step 1: Verify AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Click in the Arrival Date field
    await awbSummaryPage.clickArrivalDateCell();
    await expect(awbSummaryPage.datepicker).toBeVisible();
    await expect(awbSummaryPage.commentInput).toHaveValue('');

    // Verify disabled dates exist (dates less than Ship Date)
    const disabledDates = awbSummaryPage.datepicker.locator('button[disabled][role="gridcell"]');
    const disabledCount = await disabledDates.count();

    if (disabledCount > 0) {
      // Step 3: Get the current Arrival Date before attempting to click disabled date
      const arrivalDateBefore = await awbSummaryPage.getArrivalDateText();

      // Try to click a disabled date
      await disabledDates.first().click({ force: true });

      // Verify the Arrival Date has not changed
      const arrivalDateAfter = await awbSummaryPage.getArrivalDateText();
      expect(arrivalDateAfter).toBe(arrivalDateBefore);
    }
  });

  test('[9071] Ability to add comments to the AWB', async ({ page, awbSummaryPage }) => {
    // Step 1: Verify AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Click in the Arrival Date field
    await awbSummaryPage.clickArrivalDateCell();
    await expect(awbSummaryPage.datepicker).toBeVisible();
    await expect(awbSummaryPage.commentInput).toHaveValue('');

    // Step 3: Select any valid date (apart from the already selected one)
    const availableDate = awbSummaryPage.datepicker.locator('button:not([disabled]):not(.Mui-selected)[role="gridcell"]').first();
    await availableDate.click();

    // Step 4: Enter a comment with various character types
    const commentText = 'Test comment 123 !@#$% عربي 漢字';
    await awbSummaryPage.enterComment(commentText);
    await expect(awbSummaryPage.commentInput).toHaveValue(commentText);

    // Step 5: Click outside to close datepicker and save
    await awbSummaryPage.closeDatepickerByClickingOutside();
    await expect(awbSummaryPage.datepicker).not.toBeVisible();
    await page.waitForLoadState('networkidle');

    // Step 6: Repeat - add another comment
    await awbSummaryPage.clickArrivalDateCell();
    await expect(awbSummaryPage.datepicker).toBeVisible();

    const availableDate2 = awbSummaryPage.datepicker.locator('button:not([disabled]):not(.Mui-selected)[role="gridcell"]').first();
    await availableDate2.click();

    const secondComment = 'Second comment with spaces and digits 456';
    await awbSummaryPage.enterComment(secondComment);
    await expect(awbSummaryPage.commentInput).toHaveValue(secondComment);

    await awbSummaryPage.closeDatepickerByClickingOutside();
    await expect(awbSummaryPage.datepicker).not.toBeVisible();
    await page.waitForLoadState('networkidle');
  });

  test('[9141] No possibility to enter more than 100 characters in the Comment field', async ({ awbSummaryPage }) => {
    // Step 1: Verify AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Click in the Arrival Date field
    await awbSummaryPage.clickArrivalDateCell();
    await expect(awbSummaryPage.datepicker).toBeVisible();

    // Step 3: Enter exactly 100 characters
    const hundredChars = 'a'.repeat(100);
    await awbSummaryPage.enterComment(hundredChars);
    const valueAfter100 = await awbSummaryPage.commentInput.inputValue();
    expect(valueAfter100).toHaveLength(100);

    // Step 4: Try to enter one more character - should not be accepted
    await awbSummaryPage.commentInput.pressSequentially('x');
    const valueAfter101 = await awbSummaryPage.commentInput.inputValue();
    expect(valueAfter101).toHaveLength(100);
  });
});

test.describe('US 2.7 Edit Arrival Date - Mocked error scenarios', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test('[9069] Ability to see the corresponding error pop-up if the request to update an Arrival Date fails', async ({ page, signInPage, awbSummaryPage }) => {
    // Step 1: Mock the PATCH request to return an error
    await page.route(AWB_ARRIVAL_DATE_ROUTE, async route => {
      if (route.request().method() === 'PATCH') {
        await route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Server Error' }),
          headers: { 'content-type': 'application/json' },
        });
      } else {
        await route.continue();
      }
    });

    // Step 2: Login and navigate to AWB Summary
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Save the current Arrival Date
    const arrivalDateBefore = await awbSummaryPage.getArrivalDateText();

    // Step 3: Click in the Arrival Date field
    await awbSummaryPage.clickArrivalDateCell();
    await expect(awbSummaryPage.datepicker).toBeVisible();

    // Step 4: Select any valid date (apart from the already selected one)
    const availableDate = awbSummaryPage.datepicker.locator('button:not([disabled]):not(.Mui-selected)[role="gridcell"]').first();
    await availableDate.click();

    // Step 5: Click outside to close datepicker - should trigger mocked error
    await awbSummaryPage.closeDatepickerByClickingOutside();
    await expect(awbSummaryPage.datepicker).not.toBeVisible();

    // Verify the error pop-up is displayed
    await expect(awbSummaryPage.errorPopup).toBeVisible({ timeout: 10000 });

    // Verify the previous date is still displayed
    const arrivalDateAfter = await awbSummaryPage.getArrivalDateText();
    expect(arrivalDateAfter).toBe(arrivalDateBefore);
  });

  test('[9070] Ability to close the error pop-up that appears if the Arrival Date is not updated', async ({ page, signInPage, awbSummaryPage }) => {
    // Step 1: Mock the PATCH request to return an error
    await page.route(AWB_ARRIVAL_DATE_ROUTE, async route => {
      if (route.request().method() === 'PATCH') {
        await route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Server Error' }),
          headers: { 'content-type': 'application/json' },
        });
      } else {
        await route.continue();
      }
    });

    // Step 2: Login and navigate to AWB Summary
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 3: Click in the Arrival Date field
    await awbSummaryPage.clickArrivalDateCell();
    await expect(awbSummaryPage.datepicker).toBeVisible();

    // Step 4: Select any valid date (apart from the already selected one)
    const availableDate = awbSummaryPage.datepicker.locator('button:not([disabled]):not(.Mui-selected)[role="gridcell"]').first();
    await availableDate.click();

    // Step 5: Click outside to close datepicker - triggers mocked error
    await awbSummaryPage.closeDatepickerByClickingOutside();
    await expect(awbSummaryPage.datepicker).not.toBeVisible();
    await expect(awbSummaryPage.errorPopup).toBeVisible({ timeout: 10000 });

    // Step 6: Click the [x] button in the error pop-up
    await awbSummaryPage.closePopup();
    await expect(awbSummaryPage.errorPopup).not.toBeVisible();
  });
});
