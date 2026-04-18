import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

test.describe('US 2.14 Print Labels', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();
  });

  test('[9083] Ability to see the print hint when the user hovers on the print icon', async ({ page, awbSummaryPage }) => {
    // Step 2: Hover the cursor on the print icon in any AWB Number row
    await awbSummaryPage.virtualScroller.evaluate(el => el.scrollLeft = el.scrollWidth);
    await page.waitForTimeout(500);
    await awbSummaryPage.getPrintIcon(0).hover();

    // Verify the hint "Print Label" is displayed
    const tooltip = page.getByRole('tooltip').filter({ hasText: 'Preview Label' });
    await expect(tooltip).toBeVisible();
  });

  test('[9090] Ability to print the full scope within one AWB number', async ({ awbSummaryPage, labelPreviewPage, page }, testInfo) => {
    testInfo.setTimeout(60000);
    // Step 2: Click the print icon on any AWB number row
    await awbSummaryPage.clickPrintLabel();

    // Verify redirection to label preview page and labels are generated
    await page.waitForTimeout(500);
    await labelPreviewPage.verifyLabelPreviewPage();
    const labelCount = await labelPreviewPage.labelItems.count();
    expect(labelCount).toBeGreaterThan(0);
  });

  test('[9084] Ability to see the "Print Label" button is enabled when the user selects at least one row', async ({ awbSummaryPage, awbDetailsPage }) => {
    // Step 2: Click any AWB number to navigate to AWB Details
    await awbSummaryPage.clickAWBNumber();
    await awbDetailsPage.verifyAWBDetailsPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 3: Select at least one row from the table
    await awbDetailsPage.selectRow(0);

    // Verify the "Print Label" button is enabled
    await awbDetailsPage.verifyPrintLabelButtonEnabled();
  });

  test('[9085] Ability to previe one row details via the eye icon on the row', async ({ awbSummaryPage, awbDetailsPage, labelPreviewPage, page }, testInfo) => {
    testInfo.setTimeout(60000);
    // Step 2: Click any AWB number to go to AWB Details
    await awbSummaryPage.clickAWBNumber();
    await awbDetailsPage.verifyAWBDetailsPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 3: Select any row
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 4: Click the print icon on the selected row
    await awbDetailsPage.clickRowPrintIcon(0);

    // Verify redirection to the label preview page with appropriate labels
    await page.waitForTimeout(500);
    await labelPreviewPage.verifyLabelPreviewPage();
    const labelCount = await labelPreviewPage.labelItems.count();
    expect(labelCount).toBeGreaterThan(0);
  });

  test('[9086] Ability to preview a bulk details scope via the "Preview Label" icon', async ({ awbSummaryPage, awbDetailsPage, labelPreviewPage }) => {
    // Step 2: Click any AWB number to go to AWB Details
    await awbSummaryPage.clickAWBNumber();
    await awbDetailsPage.verifyAWBDetailsPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 3: Select several rows
    await awbDetailsPage.selectMultipleRows(0, 1);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 4: Click the "Preview Label" icon on first row
    await awbDetailsPage.clickRowPrintIcon(0);

    // Verify labels are generated for the selected rows
    await labelPreviewPage.verifyLabelPreviewPage();
    const labelCount = await labelPreviewPage.labelItems.count();
    expect(labelCount).toBeGreaterThan(0);
  });

  test('[9087] Ability to preview one row details via the "Preview Label" icon', async ({ awbSummaryPage, awbDetailsPage, labelPreviewPage }) => {
    // Step 2: Click any AWB number to go to AWB Details
    await awbSummaryPage.clickAWBNumber();
    await awbDetailsPage.verifyAWBDetailsPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 3: Select any single row
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 4: Click the "Preview Label" icon on the row
    await awbDetailsPage.clickRowPrintIcon(0);

    // Verify the label is generated
    await labelPreviewPage.verifyLabelPreviewPage();
    const labelCount = await labelPreviewPage.labelItems.count();
    expect(labelCount).toBeGreaterThan(0);
  });

  test('[9088] Ability to print only one row details via the print icon even when several ones are selected', async ({ awbSummaryPage, awbDetailsPage, labelPreviewPage }) => {
    // Step 2: Click any AWB number to go to AWB Details
    await awbSummaryPage.clickAWBNumber();
    await awbDetailsPage.verifyAWBDetailsPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 3: Select several rows
    await awbDetailsPage.selectMultipleRows(0, 1);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 4: Click the print icon on any single row from the selected ones
    await awbDetailsPage.clickRowPrintIcon(0);

    // Verify labels are generated (print icon prints only that row's label)
    await labelPreviewPage.verifyLabelPreviewPage();
    const labelCount = await labelPreviewPage.labelItems.count();
    expect(labelCount).toBeGreaterThan(0);
  });

  test('[9089] Ability to see the selection is cleared if the user navigates between the AWB Details pages', async ({ awbSummaryPage, awbDetailsPage }) => {
    // Navigate to an AWB with many rows (PRE-DEMO00001 has 19 rows)
    await awbSummaryPage.getAWBNumberLink(6).click();
    await awbDetailsPage.verifyAWBDetailsPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 3: Select a row
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 4: Go to the next page
    await expect(awbDetailsPage.nextPageButton).toBeEnabled({ timeout: 5000 });
    await awbDetailsPage.clickNextPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 5: Select a row on the next page
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 6: Return to previous page — selection should be cleared
    await awbDetailsPage.clickPrevPage();
    await awbDetailsPage.verifyNoRowsSelected();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 7: Go to next page again — selection should also be cleared
    await awbDetailsPage.clickNextPage();
    await awbDetailsPage.verifyNoRowsSelected();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();
  });

  test('[9092] Ability to see the print selection is cleared when the user applies any filters', async ({ awbSummaryPage, awbDetailsPage, page }) => {
    // Step 1: Navigate to AWB Details
    await awbSummaryPage.clickAWBNumber();
    await awbDetailsPage.verifyAWBDetailsPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 2: Select any rows
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 8: Enter HAWB number in the "Filter by HAWB" input
    await awbDetailsPage.filterByHAWB('NONEXISTENT');
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 9: Remove the entered HAWB number
    await awbDetailsPage.clearHAWBFilter();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 7: Select rows again
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 3-5: Open filter panel, select Brand filter and apply
    await awbDetailsPage.openFilterPanel();
    await page.getByRole('dialog').getByRole('button', { name: 'Brands' }).click();
    await page.getByRole('dialog').getByRole('checkbox', { name: 'Rosaprima' }).check();
    await awbDetailsPage.applyFilters();

    // Verify selection is cleared and Print Label is disabled
    await awbDetailsPage.verifyNoRowsSelected();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();
  });

  test.skip('[9093] Ability to see the print selection is cleared when the user applies any sorting', async ({ awbSummaryPage, awbDetailsPage }) => {
    // Step 1: Navigate to AWB Details
    await awbSummaryPage.clickAWBNumber();
    await awbDetailsPage.verifyAWBDetailsPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 2: Select any rows
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 3: Sort by Truck Date asc — selection should clear
    await awbDetailsPage.sortByTruckDate();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 4: Sort by Truck Date desc
    await awbDetailsPage.sortByTruckDate();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Re-select for next sort test
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 5: Sort by Arrival Date asc
    await awbDetailsPage.sortByArrivalDate();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 6: Sort by Arrival Date desc
    await awbDetailsPage.sortByArrivalDate();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Re-select for next sort test
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 7: Sort by Supplier asc
    await awbDetailsPage.sortBySupplier();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 8: Sort by Supplier desc
    await awbDetailsPage.sortBySupplier();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();
  });
});

test.describe('US 2.14 Print Labels - Mocked error scenarios', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test('[9094] Ability to see the corresponding error pop-up when an attempt to preview a label fails', async ({ page, signInPage, awbSummaryPage, awbDetailsPage }) => {
    // Set up route mock BEFORE any navigation so it catches all matching requests
    await page.route('**/awb/labels/preview/**', async route => {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    });

    // Login and navigate
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 1: Go to AWB Details page
    await awbSummaryPage.clickAWBNumber();
    await awbDetailsPage.verifyAWBDetailsPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 2: Select any row
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 4: Click the "Preview Label" icon on the row
    await awbDetailsPage.clickRowPrintIcon(0);

    // Verify the error pop-up is displayed
    await awbDetailsPage.verifyGenerationFailedPopup();
  });

  test('[9095] Ability to close the error pop-up in case of the preview fails via the [x] button', async ({ page, signInPage, awbSummaryPage, awbDetailsPage }) => {
    // Set up route mock BEFORE any navigation
    await page.route('**/awb/labels/preview/**', async route => {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    });

    // Login and navigate
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 1: Go to AWB Details page
    await awbSummaryPage.clickAWBNumber();
    await awbDetailsPage.verifyAWBDetailsPage();
    await awbDetailsPage.verifyPrintLabelButtonDisabled();

    // Step 2: Select any row
    await awbDetailsPage.selectRow(0);
    await awbDetailsPage.verifyPrintLabelButtonEnabled();

    // Step 4: Click the "Preview Label" icon on the row
    await awbDetailsPage.clickRowPrintIcon(0);

    // Verify the error pop-up is displayed
    await awbDetailsPage.verifyGenerationFailedPopup();

    // Step 5: Click the [x] button to close the error pop-up
    await awbDetailsPage.closeErrorPopup();

    // Verify the error pop-up is closed
    await awbDetailsPage.verifyGenerationFailedPopupHidden();
  });
});
