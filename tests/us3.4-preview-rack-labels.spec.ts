import { test } from './fixtures/base';
import { URLs } from './constants/urls';

test.describe('US 3.4 Preview Rack Labels', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });
  test.setTimeout(120000);

  test.beforeEach(async ({ page, signInPage, warehouseConfigPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await warehouseConfigPage.navigateToWarehouseConfig();
    await warehouseConfigPage.verifyWarehouseConfigPage();
  });

  test('[9196] Ability to see the corresponding hint via hovering on the barcode icon in the specified rack position', async ({ warehouseConfigPage }) => {
    // Expand zones to reveal rack positions with eye icons
    await warehouseConfigPage.expandFirstZone();

    // Step 3: Hover a cursor on the barcode icon of any rack position
    await warehouseConfigPage.hoverBarcodeIcon();

    // Verify the hint "Preview Label" is displayed
    await warehouseConfigPage.verifyGenerateLabelHintDisplayed();
  });

  test('[9197] Ability to generate a label for a single rack position', async ({ warehouseConfigPage }) => {
    await warehouseConfigPage.expandFirstZone();

    // Step 3: Click the barcode icon of any rack position
    await warehouseConfigPage.clickBarcodeIcon();

    // Verify the user is redirected to the page with a label
    await warehouseConfigPage.verifyLabelPageDisplayed();
  });

  test('[9199] Ability to see in the rack label the barcode value equal to rack identifier', async ({ warehouseConfigPage }) => {
    await warehouseConfigPage.expandFirstZone();

    // Step 3: Get rack position identifier before clicking
    const rackIdentifier = await warehouseConfigPage.getRackPositionIdentifier();

    // Click the barcode icon of any rack position
    await warehouseConfigPage.clickBarcodeIcon();

    // Verify the label is generated and displayed
    await warehouseConfigPage.verifyLabelPageDisplayed();

    // Step 4: Verify the barcode value equals rack identifier
    await warehouseConfigPage.verifyLabelContainsRackIdentifier(rackIdentifier);
  });

  test('[9200] Ability to produce the same barcode value if the user generates the label one more time', async ({ page, warehouseConfigPage }) => {
    await warehouseConfigPage.expandFirstZone();

    // Step 3: Get rack position identifier and generate label
    const rackIdentifier = await warehouseConfigPage.getRackPositionIdentifier();
    await warehouseConfigPage.clickBarcodeIcon();
    await warehouseConfigPage.verifyLabelPageDisplayed();

    // Step 4: Verify the barcode value equals rack identifier
    await warehouseConfigPage.verifyLabelContainsRackIdentifier(rackIdentifier);

    // Step 5: Go back and generate the label for the same rack position again
    await page.goBack({ waitUntil: 'networkidle' });
    await warehouseConfigPage.verifyWarehouseConfigPage();
    await warehouseConfigPage.expandFirstZone();
    await warehouseConfigPage.clickBarcodeIcon();
    await warehouseConfigPage.verifyLabelPageDisplayed();

    // Step 6: Verify the barcode value is not changed and equals rack identifier
    await warehouseConfigPage.verifyLabelContainsRackIdentifier(rackIdentifier);
  });

  test('[9201] Ability to see the corresponding error pop-up if the label generation process fails', async ({ warehouseConfigPage }) => {
    await warehouseConfigPage.expandFirstZone();

    // Step 3: Mock the request to generate rack label with error
    await warehouseConfigPage.mockLabelGenerationError();

    // Step 4: Click the barcode icon of any rack position
    await warehouseConfigPage.clickBarcodeIcon();

    // Verify the error pop-up "Generation failed. Please try again later" is displayed
    await warehouseConfigPage.verifyErrorPopupDisplayed();
  });

  test('[9202] Ability to close the error pop-up that appeared if the label generation process fails', async ({ warehouseConfigPage }) => {
    await warehouseConfigPage.expandFirstZone();

    // Step 3: Mock the request to generate rack label with error
    await warehouseConfigPage.mockLabelGenerationError();

    // Step 4: Click the barcode icon of any rack position
    await warehouseConfigPage.clickBarcodeIcon();
    await warehouseConfigPage.verifyErrorPopupDisplayed();

    // Step 5: Click the [x] button on the error pop-up
    await warehouseConfigPage.closeErrorPopup();

    // Verify the error pop-up is closed
    await warehouseConfigPage.verifyErrorPopupClosed();
  });

  test('[9203] Ability to generate rack labels in a bulk via the modal window to update the rack', async ({ warehouseConfigPage }) => {
    await warehouseConfigPage.expandFirstZone();

    // Step 3: Click on any Rack table
    await warehouseConfigPage.clickRackTable();
    await warehouseConfigPage.verifyRackModalDisplayed();

    // Step 4: Hover the cursor on the print icon in the modal window
    await warehouseConfigPage.verifyPrintIconInModalVisible();
    await warehouseConfigPage.hoverPrintIconInModal();
    await warehouseConfigPage.verifyGenerateLabelsHintDisplayed();

    // Step 5: Click the print icon in the modal window
    await warehouseConfigPage.clickPrintIconInModal();

    // Verify the labels for all rack positions are displayed on the page
    await warehouseConfigPage.verifyLabelsPageDisplayedWithMultipleLabels();
  });

  test('[9220] Ability to generate rack labels in a bulk according to the previous set up if rack updates are not applied', async ({ warehouseConfigPage }) => {
    await warehouseConfigPage.expandFirstZone();

    // Step 3: Click on any empty place inside the Rack table
    await warehouseConfigPage.clickRackTable();
    await warehouseConfigPage.verifyRackModalDisplayed();
    await warehouseConfigPage.verifyPrintIconInModalVisible();

    // Step 4: Change any values in any fields inside the modal window (without applying)
    await warehouseConfigPage.changeRackModalColumns('3');

    // Step 5: Click the print icon in the modal window (without applying changes)
    await warehouseConfigPage.clickPrintIconInModal();

    // Verify the labels for all rack positions according to the previous set up are displayed
    await warehouseConfigPage.verifyLabelsPageDisplayedWithMultipleLabels();
  });

  test('[9221] Ability to generate rack labels in a bulk according to the new set up if rack updates are applied', async ({ warehouseConfigPage }) => {
    await warehouseConfigPage.expandFirstZone();

    // Step 3: Click on any empty place inside the Rack table
    await warehouseConfigPage.clickRackTable();
    await warehouseConfigPage.verifyRackModalDisplayed();

    // Step 4: Change Columns/Rows values
    await warehouseConfigPage.changeRackModalColumns('4');
    await warehouseConfigPage.changeRackModalRows('2');

    // Step 5: Click "Apply" button (modal auto-closes or is closed explicitly)
    await warehouseConfigPage.clickApplyInModal();

    // Step 6: Click on the rack table again to reopen modal
    await warehouseConfigPage.clickRackTable();
    await warehouseConfigPage.verifyRackModalDisplayed();
    await warehouseConfigPage.verifyRackModalFieldsUpdated('4', '2');

    // Step 7: Click the eye icon in the modal window
    await warehouseConfigPage.clickPrintIconInModal();

    // Verify the labels for all rack positions according to the new set up are displayed
    await warehouseConfigPage.verifyLabelsPageDisplayedWithMultipleLabels();
  });

  test('[9224] Ability to generate rack labels with a new prefix in case of the prefix is updated', async ({ warehouseConfigPage }) => {
    await warehouseConfigPage.expandFirstZone();

    // Step 3: Click on any empty place inside the Rack table
    await warehouseConfigPage.clickRackTable();
    await warehouseConfigPage.verifyRackModalDisplayed();

    // Step 4: Change a Rack prefix in the modal window
    const newPrefix = `X${Date.now().toString().slice(-2)}`;
    await warehouseConfigPage.changeRackModalPrefix(newPrefix);

    // Step 5: Click "Apply" button in the modal window (modal auto-closes or is closed explicitly)
    await warehouseConfigPage.clickApplyInModal();

    // Step 6: Click the table with the updated prefix
    await warehouseConfigPage.clickRackTable();
    await warehouseConfigPage.verifyRackModalDisplayed();

    // Step 7: Click the print icon in the modal window
    await warehouseConfigPage.clickPrintIconInModal();

    // Verify the generated labels are in the new prefix
    await warehouseConfigPage.verifyLabelsPageDisplayedWithMultipleLabels();
    await warehouseConfigPage.verifyLabelsHavePrefix(newPrefix);
  });
});
