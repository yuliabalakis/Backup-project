import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

const LABEL_GENERATION_ROUTE = '**/awb/labels/preview*';

test.describe('US 2.8 Label Preview', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
  });

  test('[9133] Ability to preview all associated labels for a specific AWB Number', async ({ page, awbSummaryPage, labelPreviewPage }) => {
    // Step 1: Verify the AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2-3: Click the print icon on the first AWB row
    await awbSummaryPage.clickPrintLabel();

    // Verify redirection to label preview page
    await labelPreviewPage.verifyLabelPreviewPage();

    // Verify the first 5 labels are generated with 10x10 cm template
    await labelPreviewPage.verifyLabelsAreGenerated(5);

    // Step 4: Scroll the page to verify additional labels load in batches of 5
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState('networkidle');
    const labelCount = await labelPreviewPage.labelItems.count();
    expect(labelCount).toBeGreaterThanOrEqual(5);
    expect(labelCount % 5).toBe(0);
  });
});

test.describe('US 2.8 Label Preview - Mocked scenarios', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.skip('[9303] Ability to see the corresponding notification message if there are no labels under the selected AWB Number', async ({ page, signInPage, awbSummaryPage, labelPreviewPage }) => {
    // Mock the labels API to return empty result (simulating AWB with no labels)
    await page.route(LABEL_GENERATION_ROUTE, async route => {
      await route.fulfill({
        status: 200,
        body: JSON.stringify({ data: [] }),
        headers: { 'content-type': 'application/json' },
      });
    });

    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();

    // Step 1: Verify the AWB list is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Click the print icon on the AWB Number that doesn't have any labels
    await awbSummaryPage.clickPrintLabel();

    // Verify the notification pop-up is displayed
    await labelPreviewPage.verifyNoLabelsPopup();

    // Verify labels are not generated
    await expect(labelPreviewPage.labelItems).toHaveCount(0);
  });

  test('[9137] Ability to see the corresponding error pop-up if the printing generation is failed', async ({ page, signInPage, awbSummaryPage, labelPreviewPage }) => {
    // Step 1: Mock the request to generate printing with error
    await page.route(LABEL_GENERATION_ROUTE, async route => {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    });

    // Step 2: Login and navigate to AWB Summary
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 3-4: Click the print icon in the first row
    await awbSummaryPage.clickPrintLabel();

    // Verify the error pop-up is displayed
    await labelPreviewPage.verifyGenerationFailedPopup();

    // Verify the label is not generated
    await expect(labelPreviewPage.labelItems).toHaveCount(0);
  });
});
