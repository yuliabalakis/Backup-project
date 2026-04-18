import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

test.describe('US 3.1 View Warehouse Structure', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, warehouseConfigPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await warehouseConfigPage.navigateToWarehouseConfig();
    await warehouseConfigPage.verifyWarehouseConfigPage();
  });

  test('[9158] Ability to see a Warehouse hierarchical structure on the Warehouse Configuration page', async ({ warehouseConfigPage }) => {
    // Verify locations list is displayed in the Warehouses side menu (Country/State/City)
    await warehouseConfigPage.verifySideMenuIsVisible();
    await warehouseConfigPage.verifyLocationsDisplayed();

    // Verify warehouses are displayed inside each location with the "+Add" button
    await warehouseConfigPage.verifyWarehousesDisplayedInFirstLocation();
    await warehouseConfigPage.verifyAddButtonVisible();

    // Verify the first Warehouse from the list in the first location is selected by default
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();

    // Verify the hierarchical structure of the selected Warehouse is displayed (Warehouse/Zone/Rack/Rack position)
    await warehouseConfigPage.verifyWarehouseStructureDisplayed();
  });

  test('[9159] Ability to see all accordions of the Warehouse structure in the closed state by default', async ({ page, warehouseConfigPage }) => {
    // Verify the hierarchical Warehouse structure is displayed with all accordions closed
    await warehouseConfigPage.verifyWarehouseStructureDisplayed();
    await warehouseConfigPage.verifyAllZonesClosed();

    // Open all accordions in the Warehouse structure
    await warehouseConfigPage.expandAllZones();
    await warehouseConfigPage.verifyAllZonesExpanded();

    // Refresh the page and verify all accordions return to closed state
    await page.reload({ waitUntil: 'networkidle' });
    await warehouseConfigPage.verifyWarehouseConfigPage();
    await warehouseConfigPage.verifyAllZonesClosed();
  });

  test('[9160] Ability to select other Warehouses from the list within different Locations', async ({ warehouseConfigPage }) => {
    // Verify the first Warehouse is selected and structure is displayed
    await warehouseConfigPage.verifyFirstWarehouseIsSelected();
    await warehouseConfigPage.verifyWarehouseStructureDisplayed();
    const firstWarehouseName = await warehouseConfigPage.getSelectedWarehouseName();

    // Get all available warehouse names and select a different one
    const allNames = await warehouseConfigPage.getWarehouseButtonNames();
    const differentWarehouse = allNames.find(name => name !== firstWarehouseName);
    expect(differentWarehouse).toBeTruthy();

    // Select another Warehouse from the list
    await warehouseConfigPage.selectWarehouseByName(differentWarehouse!);
    const newSelectedName = await warehouseConfigPage.getSelectedWarehouseName();
    expect(newSelectedName).toBe(differentWarehouse);
    await warehouseConfigPage.verifyWarehouseStructureDisplayed();

    // Select the original warehouse back
    await warehouseConfigPage.selectWarehouseByName(firstWarehouseName);
    const restoredName = await warehouseConfigPage.getSelectedWarehouseName();
    expect(restoredName).toBe(firstWarehouseName);
    await warehouseConfigPage.verifyWarehouseStructureDisplayed();
  });
});
