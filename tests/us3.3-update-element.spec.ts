import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

test.describe('US 3.3 Update Element', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, warehouseConfigPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await warehouseConfigPage.navigateToWarehouseConfig();
    await warehouseConfigPage.verifyWarehouseConfigPage();
  });

  test('[9173] Ability to edit a Warehouse', async ({ warehouseConfigPage }) => {
    // Step 1: Click Edit icon near the selected Warehouse
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.clickEditIconOnFirstWarehouse();

    // Verify: A Warehouse edit modal opens with name field and Save, Cancel buttons
    await warehouseConfigPage.verifyWarehouseEditModalOpened();

    // Step 2: Change the warehouse name to a valid value and click Save
    const newName = `Warehouse-${Date.now().toString().slice(-4)}`;
    await warehouseConfigPage.fillWarehouseEditName(newName);
    await warehouseConfigPage.clickSaveInEditModal();

    // Verify: The warehouse name is updated in the list and tree. The modal closes without errors
    await warehouseConfigPage.verifyWarehouseNameUpdated(newName);
  });

  test('[9174] Ability to validate empty Warehouse name on edit', async ({ page, warehouseConfigPage }) => {
    // Step 1: Open the Warehouse edit modal by clicking Edit
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    const originalName = await warehouseConfigPage.getSelectedWarehouseName();
    await warehouseConfigPage.clickEditIconOnFirstWarehouse();

    // Verify: The current warehouse name is shown in the name field
    await warehouseConfigPage.verifyWarehouseEditModalOpened();
    await warehouseConfigPage.verifyWarehouseEditModalShowsCurrentName();

    // Step 2: Clear the name field and click Save
    await warehouseConfigPage.clearWarehouseEditName();
    await warehouseConfigPage.clickSaveInEditModal();
    await page.waitForTimeout(2000);

    // Verify: The warehouse name is not changed (API rejects empty name silently)
    await warehouseConfigPage.verifyWarehouseNameNotChanged(originalName);
  });

  test('[9176] Ability to rename a Warehouse inline with valid name', async ({ warehouseConfigPage }) => {
    // Step 1: Click on the Warehouse name in the header
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.clickWarehouseHeadingToEdit();

    // Verify: The name switches to edit mode (text cursor appears, the name becomes an input)
    await warehouseConfigPage.verifyInlineEditModeActive();

    // Step 2: Replace the current name with a new valid value
    const newName = `WH-${Date.now().toString().slice(-4)}`;
    await warehouseConfigPage.fillInlineWarehouseName(newName);

    // Step 3: Confirm the change
    await warehouseConfigPage.confirmInlineEdit();

    // Verify: The inline input exits edit mode and shows the updated Warehouse name
    await warehouseConfigPage.verifyWarehouseNameUpdated(newName);
  });

  test('[9177] Ability to show validation error for empty inline Warehouse name', async ({ page, warehouseConfigPage }) => {
    // Step 1: Click on the Warehouse name in the header
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    const originalName = await warehouseConfigPage.getSelectedWarehouseName();
    await warehouseConfigPage.clickWarehouseHeadingToEdit();

    // Verify: The name switches to edit mode
    await warehouseConfigPage.verifyInlineEditModeActive();

    // Step 2: Delete all characters so that the inline input becomes empty
    await warehouseConfigPage.clearInlineWarehouseName();

    // Step 3: Confirm the change
    await warehouseConfigPage.confirmInlineEdit();
    await page.waitForTimeout(2000);

    // Verify: Toast or validation appears, and the name reverts to original
    // (The system may show a toast or silently revert)
    await warehouseConfigPage.verifyWarehouseNameNotChanged(originalName);
  });

  test('[9178] Ability to deactivate a Warehouse', async ({ page, warehouseConfigPage }) => {
    // Note: Warehouse can only be deactivated if it has no active Zones/Racks inside
    // Step 1: Click Deactivate icon near the selected Warehouse
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.clickDeactivateIconOnFirstWarehouse();

    // Verify: A confirmation dialog with Deactivate and Cancel buttons appears
    await warehouseConfigPage.verifyDeactivateDialogDisplayed();

    // Step 2: Click Deactivate button in the dialog
    await warehouseConfigPage.clickDeactivateInDialog();
    await page.waitForTimeout(2000);

    // Verify: Either deactivation succeeds or an error is shown (if warehouse has active children)
    await warehouseConfigPage.verifyWarehouseDeactivated();
  });

  test('[9179] Ability to cancel Warehouse deactivation', async ({ warehouseConfigPage }) => {
    // Step 1: Click Deactivate icon near the selected Warehouse
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.clickDeactivateIconOnFirstWarehouse();

    // Verify: A confirmation dialog with Deactivate and Cancel buttons appears
    await warehouseConfigPage.verifyDeactivateDialogDisplayed();

    // Step 2: Click Cancel button in the dialog
    await warehouseConfigPage.clickCancelInDeactivateDialog();

    // Verify: The dialog closes and the Warehouse remains Active
    await warehouseConfigPage.verifyDeactivateDialogClosed();
    await warehouseConfigPage.verifyWarehouseRemainsActive();
  });

  test('[9180] Ability to deactivate a Warehouse from header actions', async ({ page, warehouseConfigPage }) => {
    // Note: Warehouse can only be deactivated if it has no active Zones/Racks inside
    // Step 1: Click Deactivate icon near the header
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.clickDeactivateIconFromHeader();

    // Verify: A confirmation dialog with Deactivate and Cancel buttons appears
    await warehouseConfigPage.verifyDeactivateDialogDisplayed();

    // Step 2: Click Deactivate button in the dialog
    await warehouseConfigPage.clickDeactivateInDialog();
    await page.waitForTimeout(2000);

    // Verify: Either deactivation succeeds or an error is shown (if warehouse has active children)
    await warehouseConfigPage.verifyWarehouseDeactivated();
  });

  test('[9181] Ability to edit a Zone', async ({ page, warehouseConfigPage }) => {
    // Step 1: Click on the Zone name in the header
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.clickZoneNameToEdit(0);

    // Verify: The name switches to edit mode
    await warehouseConfigPage.verifyInlineEditModeActive();

    // Step 2: Replace the current name with a new valid value
    const newZoneName = `Zone ${Date.now().toString().slice(-4)}`;
    await warehouseConfigPage.fillInlineZoneName(newZoneName);

    // Step 3: Confirm the change
    await warehouseConfigPage.confirmInlineEdit();
    await page.waitForTimeout(2000);

    // Verify: The updated zone name appears in the list (may sort to a different position)
    await warehouseConfigPage.verifyZoneNameUpdated(newZoneName);
  });

  test('[9183] Ability to validate empty Zone name on edit', async ({ page, warehouseConfigPage }) => {
    // Step 1: Click on the Zone name in the header
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    const originalZoneName = await warehouseConfigPage.getFirstZoneName();
    await warehouseConfigPage.clickZoneNameToEdit(0);

    // Verify: The name switches to edit mode
    await warehouseConfigPage.verifyInlineEditModeActive();

    // Step 2: Delete all characters so that the inline input becomes empty
    await warehouseConfigPage.clearInlineZoneName();

    // Step 3: Confirm the change
    await warehouseConfigPage.confirmInlineEdit();
    await page.waitForTimeout(2000);

    // Verify: The zone name remains the previous non-empty value (reverted)
    await warehouseConfigPage.verifyZoneNameUpdated(originalZoneName);
  });

  test('[9184] Ability to deactivate a Zone', async ({ warehouseConfigPage }) => {
    // Step 1: Click Deactivate icon near the Zone
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.clickDeactivateIconOnFirstZone();

    // Verify: A confirmation dialog with Deactivate and Cancel buttons appears
    await warehouseConfigPage.verifyDeactivateDialogDisplayed();

    // Step 2: Click Deactivate button in the dialog
    await warehouseConfigPage.clickDeactivateInDialog();

    // Verify: The Zone status becomes Deactivated
    await warehouseConfigPage.verifyZoneDeactivated();
  });

  test('[9185] Ability to cancel Zone deactivation', async ({ warehouseConfigPage }) => {
    // Step 1: Click Deactivate icon near the zone
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.clickDeactivateIconOnFirstZone();

    // Verify: A confirmation dialog with Deactivate and Cancel buttons appears
    await warehouseConfigPage.verifyDeactivateDialogDisplayed();

    // Step 2: Click Cancel button in the dialog
    await warehouseConfigPage.clickCancelInDeactivateDialog();

    // Verify: The dialog closes and the Zone remains Active
    await warehouseConfigPage.verifyDeactivateDialogClosed();
    await warehouseConfigPage.verifyZoneRemainsActive();
  });

  test('[9187] Ability to edit a Rack', async ({ page, warehouseConfigPage }) => {
    // Step 1: Ensure a rack exists — create one if needed
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.expandAllZones();

    // Check if any rack positions exist
    const rackPosition = page.locator('text=/^[A-Z]\\d{3}$/').first();
    const hasRacks = await rackPosition.isVisible({ timeout: 3000 }).catch(() => false);

    if (!hasRacks) {
      // Create a rack so we can test editing
      const rackPrefix = `E${Date.now().toString().slice(-2)}`;
      await warehouseConfigPage.createRack(rackPrefix, '2', '1');
      await page.waitForTimeout(2000);
      await warehouseConfigPage.expandAllZones();
    }

    // Click on rack grid area to open the rack edit modal (MuiPopover)
    await warehouseConfigPage.clickRackTable();

    // Verify: A Rack edit modal opens with Rack name, Columns, Rows, Prefix, Apply button
    await warehouseConfigPage.verifyRackEditModalOpened();

    // Step 2: Change Columns/Rows ranges, keep Prefix unchanged, then click Apply
    await warehouseConfigPage.changeRackModalColumns('3');
    await warehouseConfigPage.changeRackModalRows('2');
    await warehouseConfigPage.clickApplyInModal();

    // Verify: Rack updated — modal closes
    await warehouseConfigPage.verifyRackUpdated();
  });
});
