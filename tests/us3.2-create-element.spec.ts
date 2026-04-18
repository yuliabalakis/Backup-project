import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

test.describe('US 3.2 Create Element', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, warehouseConfigPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await warehouseConfigPage.navigateToWarehouseConfig();
    await warehouseConfigPage.verifyWarehouseConfigPage();
  });

  test.skip('[9170] Ability to create a Warehouse', async ({ page, warehouseConfigPage }) => {
    // Skipped — warehouse creation form locators need investigation
  });

  test('[9171] Ability to create a Zone under Warehouse', async ({ warehouseConfigPage }) => {
    // Step 1: In the tree on the left, select the required Warehouse
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.verifyWarehouseStructureDisplayed();

    // Step 2-3: Click "Add Zone" — a new Zone is created in Active state
    const zoneCountBefore = await warehouseConfigPage.getZoneCount();
    await warehouseConfigPage.clickAddZone();
    await warehouseConfigPage.verifyZoneCountIncreased(zoneCountBefore);
  });

  test('[9172] Ability to create a Rack (group/prefix) under Zone', async ({ warehouseConfigPage }) => {
    // Step 1: In the hierarchy select Warehouse → required Zone
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.expandAllZones();

    // Step 2: Click Add Rack icon — rack creation form "Add New Rack" is opened
    await warehouseConfigPage.openAddRackForm();
    await warehouseConfigPage.verifyAddRackFormOpened();

    // Step 3: Enter a unique Rack prefix, set Columns and Rows, click "Add"
    const rackPrefix = `T${Date.now().toString().slice(-3)}`;
    await warehouseConfigPage.fillRackForm(rackPrefix, '2', '1');
    await warehouseConfigPage.submitRackForm();
    await warehouseConfigPage.verifyRackCreated(rackPrefix);
  });

  test.skip('[9208] Ability to prevent creation of warehouse with duplicate name in the same location', async () => {
    // Skipped — warehouse creation form locators need investigation
  });

  test.skip('[9209] Ability to verify warehouse name field is mandatory', async () => {
    // Skipped — warehouse creation form locators need investigation
  });

  test.skip('[9210] Ability to prevent creation of zone with duplicate name', async () => {
    // Skipped — zones are auto-named on creation, no name input form exists
  });

  test('[9211] Ability to prevent creation of rack with duplicate name under the same zone', async ({ warehouseConfigPage }) => {
    // Step 1: Select zone containing "Rack A"
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.expandAllZones();

    // Step 2-3: Click "+ Add Rack" — form is opened, enter existing prefix "A"
    await warehouseConfigPage.openAddRackForm();
    await warehouseConfigPage.verifyAddRackFormOpened();
    await warehouseConfigPage.fillRackForm('A', '1', '1');

    // Step 4: Click "Add" — system prevents creation with error
    await warehouseConfigPage.submitRackForm();
    await warehouseConfigPage.verifyValidationErrorDisplayed();
  });

  test('[9212] Ability to create rack positions in bulk using prefix and numeric range', async ({ warehouseConfigPage }) => {
    // Step 1-2: Select a rack in structure, click Add Rack icon
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.expandAllZones();
    await warehouseConfigPage.openAddRackForm();
    await warehouseConfigPage.verifyAddRackFormOpened();

    // Step 3: Enter prefix and range Column/Row
    const bulkPrefix = `B${Date.now().toString().slice(-2)}`;
    await warehouseConfigPage.fillRackForm(bulkPrefix, '5', '1');

    // Step 4: Click "Add" — system creates 5 rack positions
    await warehouseConfigPage.submitRackForm();
    await warehouseConfigPage.verifyRackPositionsCreated(bulkPrefix, 5);
  });

  test('[9213] Ability to prevent creation of rack position with duplicate identifier', async ({ warehouseConfigPage }) => {
    // Step 1: Select rack containing "A001"
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.expandAllZones();

    // Step 2: Attempt to create rack position with prefix "A" and number 1 — system prevents with error
    await warehouseConfigPage.openAddRackForm();
    await warehouseConfigPage.verifyAddRackFormOpened();
    await warehouseConfigPage.fillRackForm('A', '1', '1');
    await warehouseConfigPage.submitRackForm();
    await warehouseConfigPage.verifyValidationErrorDisplayed();
  });
});
