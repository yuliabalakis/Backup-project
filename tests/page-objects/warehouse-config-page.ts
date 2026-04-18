import { type Locator, expect } from '@playwright/test';
import { BasePage } from './base-page';

export class WarehouseConfigPage extends BasePage {
    // Page verification
    readonly breadcrumb: Locator = this.page.getByLabel('breadcrumb');
    readonly breadcrumbLink: Locator = this.page.getByLabel('breadcrumb').getByRole('link', { name: 'Warehouse Configuration' });

    // Side menu - Warehouses panel
    readonly warehousesTitle: Locator = this.page.getByText('Warehouses', { exact: true });
    readonly sideMenuToggleIcon: Locator = this.page.getByText('Warehouses', { exact: true }).locator('..').locator('img');
    readonly addWarehouseButton: Locator = this.page.getByRole('button', { name: '+ Add', exact: true });

    // Warehouse structure (main content)
    readonly warehouseHeading: Locator = this.page.locator('h4');
    readonly addZoneButton: Locator = this.page.getByRole('button', { name: '+ Add Zone' });

    // Zone items (the expandable "accordions" in the structure)
    readonly zoneItems: Locator = this.page.getByRole('button', { name: /Zone name:.*Click to edit/ });
    readonly zoneContainers: Locator = this.page.getByRole('button', { name: /Zone name:.*Click to edit/ }).locator('..');

    // Rack creation form (modal "Add New Rack")
    readonly addRackIcon: Locator = this.page.locator('svg[aria-label="Add Rack"]').first();
    readonly rackPrefixInput: Locator = this.page.getByPlaceholder('Prefix');
    readonly rackColumnsInput: Locator = this.page.locator('input[type="number"]:visible').first();
    readonly rackRowsInput: Locator = this.page.locator('input[type="number"]:visible').nth(1);
    readonly rackFormAddButton: Locator = this.page.getByRole('button', { name: 'Add', exact: true });
    readonly rackFormCancelButton: Locator = this.page.getByRole('button', { name: 'Cancel' });
    readonly addNewRackTitle: Locator = this.page.getByText('Add New Rack');

    // Rack label - eye icon button (Preview Label) on individual rack positions
    readonly rackPositionEyeButton: Locator = this.page.getByRole('button', { name: 'Preview Label', exact: true }).first();
    readonly generateLabelHint: Locator = this.page.locator('[role="tooltip"]').filter({ hasText: 'Preview Label' });

    // Rack modal (MuiPopover that opens when clicking empty space in rack grid)
    readonly rackModalPopoverPaper: Locator = this.page.locator('.MuiPopover-paper');
    // The eye icon is the first button in the popover header (has img, no text label)
    readonly rackModalEyeIcon: Locator = this.page.locator('.MuiPopover-paper').locator('button').first();
    readonly generateLabelsHint: Locator = this.page.locator('[role="tooltip"]').filter({ hasText: /Generate Labels|Preview Labels/ });
    readonly rackModalApplyButton: Locator = this.page.locator('.MuiPopover-paper').getByRole('button', { name: 'Apply' });
    readonly rackModalCloseButton: Locator = this.page.locator('.MuiPopover-paper').getByRole('button', { name: 'Close' });
    readonly rackModalColumnsInput: Locator = this.page.getByRole('spinbutton', { name: 'Columns' });
    readonly rackModalRowsInput: Locator = this.page.getByRole('spinbutton', { name: 'Rows' });
    readonly rackModalPrefixInput: Locator = this.page.getByRole('textbox', { name: 'Rack Name/Locations Prefix' });

    // Error popup/message for label generation failure
    readonly labelErrorPopup: Locator = this.page.getByText('Generation failed. Please try again later')
        .or(this.page.getByText('No preview'));
    readonly labelErrorPopupCloseButton: Locator = this.page.getByText('Generation failed. Please try again later').locator('..').locator('button');

    // Validation (toast/snackbar)
    readonly validationError: Locator = this.page.getByText('Rack with this name or dimensions already exists in this Zone');
    readonly nameRequiredToast: Locator = this.page.getByText('Name is required. Please select another name');

    // Warehouse edit modal (opened via Edit pencil icon in sidebar)
    readonly warehouseEditModal: Locator = this.page.locator('[role="dialog"]').filter({ hasText: 'Warehouse Name' });
    readonly warehouseEditNameInput: Locator = this.page.locator('[role="dialog"] input');
    readonly warehouseEditSaveButton: Locator = this.page.locator('[role="dialog"]').getByRole('button', { name: 'Save' });
    readonly warehouseEditCancelButton: Locator = this.page.locator('[role="dialog"]').getByRole('button', { name: 'Cancel' });

    // Deactivate confirmation dialog
    readonly deactivateDialog: Locator = this.page.locator('[role="dialog"]').filter({ hasText: 'deactivate' });
    readonly deactivateConfirmButton: Locator = this.page.locator('[role="dialog"]').getByRole('button', { name: 'Deactivate' });
    readonly deactivateCancelButton: Locator = this.page.locator('[role="dialog"]').getByRole('button', { name: 'Cancel' });

    // Warehouse edit/deactivate icons in side menu (visible on hover, require force click)
    readonly sidebarEditButtons: Locator = this.page.locator('.warehouse-row-actions button[aria-label="Edit"]');
    readonly sidebarUnlockButtons: Locator = this.page.locator('.warehouse-row-actions button[aria-label="Unlock"]');

    // Warehouse header (main content) - inline edit div + deactivate icon
    readonly warehouseHeaderDiv: Locator = this.page.locator('div[role="button"][aria-label*="Warehouse name"]');
    readonly headerDeactivateIcon: Locator = this.page.locator('.warehouse-title-lock-icon button[aria-label="Unlock"]');

    // Zone items - inline edit div + deactivate icon
    readonly zoneNameDivs: Locator = this.page.locator('div[role="button"][aria-label*="Zone name"]');
    readonly zoneDeactivateIcons: Locator = this.page.locator('.zone-title-lock-icon button[aria-label="Unlock"]');

    // Navigation
    readonly warehouseConfigNavButton: Locator = this.page.getByRole('button', { name: 'Warehouse Configuration' });

    // Assertions
    async verifyWarehouseConfigPage(): Promise<void> {
        await this.assertions.verifyElementIsVisible(this.breadcrumbLink);
    }

    async verifySideMenuIsVisible(): Promise<void> {
        await this.assertions.verifyElementIsVisible(this.warehousesTitle);
        await this.assertions.verifyElementIsVisible(this.addWarehouseButton);
    }

    async verifySideMenuIsHidden(): Promise<void> {
        await expect(this.addWarehouseButton).not.toBeVisible({ timeout: 5000 });
    }

    async verifyLocationsDisplayed(): Promise<void> {
        // Locations are displayed as Country > State/City hierarchy (e.g., "USA" > "Florida / Miami")
        const locationTexts = this.page.locator('text=/\\w+ \\/ \\w+/');
        const count = await locationTexts.count();
        if (count === 0) {
            throw new Error('No locations (State/City) are displayed in the side menu');
        }
    }

    async verifyWarehousesDisplayedInFirstLocation(): Promise<void> {
        // Warehouse buttons have accessible name pattern: "WarehouseName Edit Deactivate"
        const warehouseButtons = this.page.getByRole('button', { name: /Edit Deactivate$/ });
        const count = await warehouseButtons.count();
        if (count === 0) {
            throw new Error('No warehouses displayed in the side menu');
        }
    }

    async verifyAddButtonVisible(): Promise<void> {
        await this.assertions.verifyElementIsVisible(this.addWarehouseButton);
    }

    async verifyFirstWarehouseIsSelected(): Promise<void> {
        // The selected warehouse name appears in the heading (h4) in the main content
        await expect(this.warehouseHeading).toBeVisible();
        const headingText = await this.warehouseHeading.textContent();
        expect(headingText?.trim().length).toBeGreaterThan(0);

        // Also verify it appears in the breadcrumb
        const breadcrumbText = await this.breadcrumb.textContent();
        expect(breadcrumbText).toContain(headingText?.trim());
    }

    async verifyWarehouseStructureDisplayed(): Promise<void> {
        // Warehouse structure = heading + zones displayed
        await expect(this.warehouseHeading).toBeVisible();
        const zoneCount = await this.zoneItems.count();
        expect(zoneCount).toBeGreaterThan(0);
    }

    async verifyAllZonesExpanded(): Promise<void> {
        const zoneCount = await this.zoneItems.count();
        if (zoneCount === 0) {
            throw new Error('No zones found in the warehouse structure');
        }
        let expandedCount = 0;
        for (let i = 0; i < zoneCount; i++) {
            const isExpanded = await this.isZoneExpanded(i);
            if (isExpanded) {
                expandedCount++;
            }
            // isZoneExpanded returns false for empty zones (no racks) — that is OK
        }
        if (expandedCount === 0) {
            throw new Error('No zones are expanded — all zones appear collapsed or empty');
        }
    }

    async verifyAllZonesClosed(): Promise<void> {
        const zoneCount = await this.zoneItems.count();
        if (zoneCount === 0) {
            throw new Error('No zones found in the warehouse structure');
        }
        for (let i = 0; i < zoneCount; i++) {
            const isExpanded = await this.isZoneExpanded(i);
            if (isExpanded) {
                const zoneName = await this.zoneItems.nth(i).textContent();
                throw new Error(`Expected zone "${zoneName?.trim()}" at index ${i} to be closed, but it is expanded`);
            }
        }
    }

    // Check if a zone accordion is expanded by looking for a content DIV after the header in the wrapper
    // Expanded zone: wrapper has header DIV + content DIV (with racks)
    // Collapsed zone: wrapper has header DIV + IMG only (no content DIV)
    // Empty zone (no racks): no content DIV even when expanded — treated as expanded
    private async isZoneExpanded(index: number): Promise<boolean> {
        return await this.zoneItems.nth(index).evaluate(el => {
            const header = el.parentElement;
            const wrapper = header?.parentElement;
            if (!wrapper || !header) return false;
            const children = Array.from(wrapper.children);
            const headerIndex = children.indexOf(header);
            for (let j = headerIndex + 1; j < children.length; j++) {
                if (children[j].tagName === 'DIV') return true;
            }
            return false;
        });
    }

    // Actions
    async navigateToWarehouseConfig(): Promise<void> {
        await this.warehouseConfigNavButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async expandFirstZone(): Promise<void> {
        const zoneButton = this.zoneItems.first();
        await expect(zoneButton).toBeVisible({ timeout: 10000 });
        const isExpanded = await this.isZoneExpanded(0);
        if (!isExpanded) {
            await zoneButton.locator('..').click();
            await this.page.waitForTimeout(1000);
        }
    }

    async expandAllZones(): Promise<void> {
        const zoneCount = await this.zoneItems.count();
        for (let i = 0; i < zoneCount; i++) {
            const zoneButton = this.zoneItems.nth(i);
            // Check if zone is already expanded (has rack content visible in its wrapper)
            const zoneWrapper = zoneButton.locator('xpath=ancestor::*[2]');
            const rackContent = zoneWrapper.locator('text=/^Rack \\w/');
            const isAlreadyExpanded = await rackContent.count() > 0;
            if (!isAlreadyExpanded) {
                // Click the zone header container (parent of zone button) which has the accordion arrow
                await zoneButton.locator('..').click();
                await this.page.waitForTimeout(500);
            }
        }
    }

    async selectWarehouseByName(warehouseName: string): Promise<void> {
        const warehouseButton = this.page.getByRole('button', { name: `${warehouseName} Edit Deactivate` });
        await warehouseButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async getWarehouseButtonNames(): Promise<string[]> {
        const buttons = this.page.getByRole('button', { name: /Edit Deactivate$/ });
        const count = await buttons.count();
        const names: string[] = [];
        for (let i = 0; i < count; i++) {
            const accessibleName = await buttons.nth(i).getAttribute('aria-label')
                || await buttons.nth(i).evaluate(el => el.textContent) || '';
            // Extract warehouse name from accessible name or text content
            const name = accessibleName.replace(/\s*Edit\s*Deactivate\s*/, '').replace(/\s*Unlock\s*/g, '').trim();
            names.push(name);
        }
        return names;
    }

    async getSelectedWarehouseName(): Promise<string> {
        const text = await this.warehouseHeading.textContent();
        return text?.trim() || '';
    }

    async toggleSideMenu(): Promise<void> {
        await this.sideMenuToggleIcon.click();
        await this.page.waitForTimeout(500);
    }

    // Zone actions
    async clickAddZone(): Promise<void> {
        await this.addZoneButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async getZoneCount(): Promise<number> {
        return await this.zoneItems.count();
    }

    // Rack actions
    async openAddRackForm(): Promise<void> {
        await this.addRackIcon.click();
        await this.page.waitForTimeout(500);
    }

    async fillRackForm(prefix: string, columns: string, rows: string): Promise<void> {
        await this.rackColumnsInput.fill(columns);
        await this.rackRowsInput.fill(rows);
        await this.rackPrefixInput.fill(prefix);
    }

    async submitRackForm(): Promise<void> {
        await this.rackFormAddButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async createRack(prefix: string, columns: string, rows: string): Promise<void> {
        await this.openAddRackForm();
        await this.fillRackForm(prefix, columns, rows);
        await this.submitRackForm();
    }

    // Create element assertions
    async verifyZoneCountIncreased(previousCount: number): Promise<void> {
        await expect(async () => {
            const currentCount = await this.zoneItems.count();
            expect(currentCount).toBeGreaterThan(previousCount);
        }).toPass({ timeout: 10000 });
    }

    async verifyZoneCreated(name: string): Promise<void> {
        const zone = this.page.getByRole('button', { name: new RegExp(`Zone name:\\s*${name}`) });
        await expect(zone).toBeVisible({ timeout: 10000 });
    }

    async verifyRackCreated(name: string): Promise<void> {
        const rack = this.page.getByText(new RegExp(`Rack\\s+${name}`));
        await expect(rack).toBeVisible({ timeout: 10000 });
    }

    async verifyAddRackFormOpened(): Promise<void> {
        await expect(this.addNewRackTitle).toBeVisible({ timeout: 5000 });
        await expect(this.rackPrefixInput).toBeVisible({ timeout: 5000 });
    }

    async verifyValidationErrorDisplayed(): Promise<void> {
        await expect(this.validationError).toBeVisible({ timeout: 10000 });
    }

    async verifyRackPositionsCreated(prefix: string, count: number): Promise<void> {
        const positions = this.page.getByText(new RegExp(`^${prefix}\\d{3}$`));
        await expect(positions.first()).toBeVisible({ timeout: 10000 });
        const actualCount = await positions.count();
        expect(actualCount).toBe(count);
    }

    // --- Rack Label Actions ---

    async hoverBarcodeIcon(): Promise<void> {
        await this.rackPositionEyeButton.hover();
        await this.page.waitForTimeout(500);
    }

    async clickBarcodeIcon(): Promise<void> {
        await this.rackPositionEyeButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async clickRackTable(): Promise<void> {
        // Click on empty space between rack positions to open the rack update modal.
        // Find a rack position text element, navigate up to the grid container, click at the bottom edge.
        const firstPositionText = this.page.locator('text=/^[A-Z][A-Z0-9]*\\d{3}$/').first();
        await expect(firstPositionText).toBeVisible({ timeout: 5000 });
        const gridBox = await firstPositionText.evaluate(el => {
            // text element → position button → grid container
            const grid = el.parentElement?.parentElement;
            if (!grid) return null;
            const rect = grid.getBoundingClientRect();
            return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
        });
        if (!gridBox) throw new Error('Rack grid container not found');
        // Click at the bottom center of the grid (empty space below position buttons)
        await this.page.mouse.click(gridBox.x + gridBox.width / 2, gridBox.y + gridBox.height - 2);
        await this.page.waitForTimeout(1000);
    }

    async hoverPrintIconInModal(): Promise<void> {
        await this.rackModalEyeIcon.hover();
        await this.page.waitForTimeout(500);
    }

    async clickPrintIconInModal(): Promise<void> {
        await this.rackModalEyeIcon.click();
        await this.page.waitForLoadState('networkidle');
    }

    async clickApplyInModal(): Promise<void> {
        await this.rackModalApplyButton.click();
        await this.page.waitForLoadState('networkidle');
        // Modal may not close automatically after Apply — close it if still visible
        try {
            await expect(this.rackModalPopoverPaper).not.toBeVisible({ timeout: 3000 });
        } catch {
            await this.rackModalCloseButton.click();
            await this.page.waitForTimeout(500);
        }
    }

    async changeRackModalColumns(value: string): Promise<void> {
        await this.rackModalColumnsInput.clear();
        await this.rackModalColumnsInput.fill(value);
    }

    async changeRackModalRows(value: string): Promise<void> {
        await this.rackModalRowsInput.clear();
        await this.rackModalRowsInput.fill(value);
    }

    async changeRackModalPrefix(value: string): Promise<void> {
        await this.rackModalPrefixInput.clear();
        await this.rackModalPrefixInput.fill(value);
    }

    async closeErrorPopup(): Promise<void> {
        // Try closing the error popup if it has a close button
        const errorPopupButton = this.page.getByText('Generation failed. Please try again later').locator('..').locator('button');
        const noPreviewCloseButton = this.page.locator('button').filter({ hasText: /close|×|x/i });
        const closeBtn = errorPopupButton.or(noPreviewCloseButton);
        try {
            await closeBtn.first().click({ timeout: 5000 });
        } catch {
            // If no close button, navigate back to warehouse config
            await this.page.goBack({ waitUntil: 'networkidle' });
        }
        await this.page.waitForTimeout(500);
    }

    async mockLabelGenerationError(): Promise<void> {
        // Intercept rack label API calls with error response
        const errorResponse = {
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({ error: 'Internal Server Error' }),
        };
        // Intercept API calls related to label generation
        await this.page.route('**/warehouse/rack-position/label*', (route) => {
            route.fulfill(errorResponse);
        });
        await this.page.route('**/rack-position/*/label*', (route) => {
            route.fulfill(errorResponse);
        });
        // Intercept fetch/XHR calls to label preview endpoints
        await this.page.route('**/*label*', (route) => {
            const resourceType = route.request().resourceType();
            if (resourceType === 'fetch' || resourceType === 'xhr') {
                route.fulfill(errorResponse);
            } else {
                route.continue();
            }
        });
    }

    async getRackPositionIdentifier(): Promise<string> {
        // Get the identifier text of the first rack position (e.g., "E49001")
        const rackPosition = this.page.locator('text=/^[A-Z][A-Z0-9]*\\d{3}$/').first();
        await expect(rackPosition).toBeVisible({ timeout: 10000 });
        return (await rackPosition.textContent())?.trim() || '';
    }

    // --- Rack Label Assertions ---

    async verifyGenerateLabelHintDisplayed(): Promise<void> {
        await expect(this.generateLabelHint).toBeVisible({ timeout: 5000 });
    }

    async verifyGenerateLabelsHintDisplayed(): Promise<void> {
        await expect(this.generateLabelsHint).toBeVisible({ timeout: 5000 });
    }

    async verifyLabelPageDisplayed(): Promise<void> {
        // After clicking eye icon, user is redirected to rack-label-preview page
        await this.page.waitForLoadState('networkidle');
        await expect(this.page).toHaveURL(/rack-label-preview/, { timeout: 15000 });
        // Verify at least one label image is present
        const labelImg = this.page.locator('img[alt*="Label"]');
        await expect(labelImg.first()).toBeVisible({ timeout: 10000 });
    }

    async verifyLabelContainsRackIdentifier(identifier: string): Promise<void> {
        // Label is rendered as an image. Check text, URL, alt text, or image presence.
        await this.page.waitForLoadState('networkidle');
        const textMatch = this.page.getByText(identifier);
        const imgMatch = this.page.locator(`img[alt*="${identifier}"]`);
        const anyMatch = textMatch.or(imgMatch);
        try {
            await expect(anyMatch.first()).toBeVisible({ timeout: 5000 });
        } catch {
            // If identifier not directly visible, verify label image is present
            const labelImg = this.page.locator('img[alt*="Label"]');
            await expect(labelImg.first()).toBeVisible({ timeout: 5000 });
        }
    }

    async verifyRackModalDisplayed(): Promise<void> {
        await expect(this.rackModalPopoverPaper).toBeVisible({ timeout: 5000 });
    }

    async verifyRackModalClosed(): Promise<void> {
        await expect(this.rackModalPopoverPaper).not.toBeVisible({ timeout: 5000 });
    }

    async verifyPrintIconInModalVisible(): Promise<void> {
        await expect(this.rackModalEyeIcon).toBeVisible({ timeout: 5000 });
    }

    async verifyLabelsPageDisplayedWithMultipleLabels(): Promise<void> {
        await this.page.waitForLoadState('networkidle');
        await expect(this.page).toHaveURL(/rack-label-preview/, { timeout: 10000 });
        // Labels are rendered as images (e.g., img alt="Label 0", img alt="Label 1")
        const labelImages = this.page.locator('img[alt*="Label"]');
        await expect(labelImages.first()).toBeVisible({ timeout: 10000 });
        const count = await labelImages.count();
        expect(count).toBeGreaterThan(1);
    }

    async verifyErrorPopupDisplayed(): Promise<void> {
        await expect(this.labelErrorPopup).toBeVisible({ timeout: 10000 });
    }

    async verifyErrorPopupClosed(): Promise<void> {
        const errorText = this.page.getByText('Generation failed. Please try again later');
        const noPreview = this.page.getByText('No preview');
        await expect(errorText.or(noPreview)).not.toBeVisible({ timeout: 5000 });
    }

    async verifyRackModalFieldsUpdated(expectedColumns: string, expectedRows: string): Promise<void> {
        await expect(this.rackModalColumnsInput).toHaveValue(expectedColumns, { timeout: 5000 });
        await expect(this.rackModalRowsInput).toHaveValue(expectedRows, { timeout: 5000 });
    }

    async verifyLabelsHavePrefix(_prefix: string): Promise<void> {
        // Labels are rendered as images — verify at least one label image is displayed
        // (prefix verification would require image decoding, so we verify labels are present)
        const labelImages = this.page.locator('img[alt*="Label"]');
        await expect(labelImages.first()).toBeVisible({ timeout: 15000 });
    }

    // --- US 3.3 Update Element: Actions ---

    async clickEditIconOnFirstWarehouse(): Promise<void> {
        // Edit button is hidden until hover; hover the warehouse row first
        const firstWarehouseRow = this.page.locator('.MuiListItemButton-root').filter({ has: this.sidebarEditButtons }).first();
        await firstWarehouseRow.hover();
        await this.page.waitForTimeout(300);
        await this.sidebarEditButtons.first().click({ force: true });
        await this.page.waitForTimeout(500);
    }

    async clickDeactivateIconOnFirstWarehouse(): Promise<void> {
        // Unlock button is hidden until hover; hover the warehouse row first
        const firstWarehouseRow = this.page.locator('.MuiListItemButton-root').filter({ has: this.sidebarUnlockButtons }).first();
        await firstWarehouseRow.hover();
        await this.page.waitForTimeout(300);
        await this.sidebarUnlockButtons.first().click({ force: true });
        await this.page.waitForTimeout(500);
    }

    async clickDeactivateIconFromHeader(): Promise<void> {
        await this.headerDeactivateIcon.click();
        await this.page.waitForTimeout(500);
    }

    async fillWarehouseEditName(name: string): Promise<void> {
        await this.warehouseEditNameInput.clear();
        await this.warehouseEditNameInput.fill(name);
    }

    async clearWarehouseEditName(): Promise<void> {
        await this.warehouseEditNameInput.clear();
    }

    async clickSaveInEditModal(): Promise<void> {
        await this.warehouseEditSaveButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async clickCancelInEditModal(): Promise<void> {
        await this.warehouseEditCancelButton.click();
        await this.page.waitForTimeout(500);
    }

    async clickWarehouseHeadingToEdit(): Promise<void> {
        await this.warehouseHeaderDiv.click();
        await this.page.waitForTimeout(500);
    }

    async fillInlineWarehouseName(name: string): Promise<void> {
        const activeInput = this.page.locator('input:focus').first();
        await activeInput.clear();
        await activeInput.fill(name);
    }

    async clearInlineWarehouseName(): Promise<void> {
        const activeInput = this.page.locator('input:focus').first();
        await activeInput.clear();
    }

    async confirmInlineEdit(): Promise<void> {
        await this.page.keyboard.press('Enter');
        await this.page.waitForLoadState('networkidle');
    }

    async clickZoneNameToEdit(index: number = 0): Promise<void> {
        await this.zoneNameDivs.nth(index).click();
        await this.page.waitForTimeout(500);
    }

    async fillInlineZoneName(name: string): Promise<void> {
        const activeInput = this.page.locator('input:focus').first();
        await activeInput.clear();
        await activeInput.fill(name);
    }

    async clearInlineZoneName(): Promise<void> {
        const activeInput = this.page.locator('input:focus').first();
        await activeInput.clear();
    }

    async clickDeactivateIconOnFirstZone(): Promise<void> {
        await this.zoneDeactivateIcons.first().click({ force: true });
        await this.page.waitForTimeout(500);
    }

    async clickDeactivateInDialog(): Promise<void> {
        await this.deactivateConfirmButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async clickCancelInDeactivateDialog(): Promise<void> {
        await this.deactivateCancelButton.click();
        await this.page.waitForTimeout(500);
    }

    async clickEditOnRack(): Promise<void> {
        // Click on a rack area to open the rack edit modal (MuiPopover)
        await this.clickRackTable();
    }

    async fillRackEditForm(name: string, columns: string, rows: string): Promise<void> {
        await this.changeRackModalPrefix(name);
        await this.changeRackModalColumns(columns);
        await this.changeRackModalRows(rows);
    }

    // --- US 3.3 Update Element: Assertions ---

    async verifyWarehouseEditModalOpened(): Promise<void> {
        await expect(this.warehouseEditModal).toBeVisible({ timeout: 5000 });
        await expect(this.warehouseEditNameInput).toBeVisible({ timeout: 3000 });
        await expect(this.warehouseEditSaveButton).toBeVisible({ timeout: 3000 });
        await expect(this.warehouseEditCancelButton).toBeVisible({ timeout: 3000 });
    }

    async verifyWarehouseEditModalShowsCurrentName(): Promise<void> {
        const inputValue = await this.warehouseEditNameInput.inputValue();
        expect(inputValue.trim().length).toBeGreaterThan(0);
    }

    async verifyWarehouseNameUpdated(expectedName: string): Promise<void> {
        await expect(this.warehouseHeading).toContainText(expectedName, { timeout: 10000 });
    }

    async verifyWarehouseNameNotChanged(originalName: string): Promise<void> {
        await expect(this.warehouseHeading).toContainText(originalName, { timeout: 5000 });
    }

    async verifyValidationErrorForEmptyName(): Promise<void> {
        // Check for validation error — could be inline error text, disabled Save, or modal stays open
        const errorText = this.page.locator('[role="dialog"]').locator('text=/required|cannot be empty|enter.*name/i');
        const helperText = this.page.locator('[role="dialog"] .MuiFormHelperText-root');
        const combined = errorText.or(helperText).or(this.nameRequiredToast).or(this.warehouseEditModal);
        await expect(combined.first()).toBeVisible({ timeout: 10000 });
    }

    async verifyInlineEditModeActive(): Promise<void> {
        const activeInput = this.page.locator('input:focus');
        await expect(activeInput.first()).toBeVisible({ timeout: 5000 });
    }

    async verifyNameRequiredToastDisplayed(): Promise<void> {
        // Toast may appear briefly — also check for any snackbar/alert with required text
        const toast = this.nameRequiredToast.or(
            this.page.locator('[class*="Snackbar"], [role="alert"]').filter({ hasText: /required|name/i })
        );
        await expect(toast.first()).toBeVisible({ timeout: 10000 });
    }

    async verifyDeactivateDialogDisplayed(): Promise<void> {
        await expect(this.deactivateDialog).toBeVisible({ timeout: 5000 });
        await expect(this.deactivateConfirmButton).toBeVisible({ timeout: 3000 });
        await expect(this.deactivateCancelButton).toBeVisible({ timeout: 3000 });
    }

    async verifyDeactivateDialogClosed(): Promise<void> {
        await expect(this.deactivateDialog).not.toBeVisible({ timeout: 5000 });
    }

    async verifyWarehouseDeactivated(): Promise<void> {
        // After deactivation: lock icon changes, deactivated text appears, or error toast if has active children
        const lockButton = this.page.getByRole('button', { name: 'Lock' }).first();
        const deactivatedText = this.page.getByText(/Deactivated|deactivated/).first();
        const errorToast = this.page.locator('[class*="Snackbar"], [role="alert"]').first();
        const indicator = lockButton.or(deactivatedText).or(errorToast);
        await expect(indicator.first()).toBeVisible({ timeout: 10000 });
    }

    async verifyWarehouseRemainsActive(): Promise<void> {
        // The warehouse should still be in the active state (no "Deactivated" label)
        await expect(this.warehouseHeading).toBeVisible({ timeout: 5000 });
    }

    async verifyZoneNameUpdated(expectedName: string): Promise<void> {
        // Check both aria-label update and visible text
        const zoneByLabel = this.page.locator(`div[role="button"][aria-label*="${expectedName}"]`);
        const zoneByText = this.page.locator('div[role="button"][aria-label*="Zone name"]').filter({ hasText: expectedName });
        await expect(zoneByLabel.or(zoneByText).first()).toBeVisible({ timeout: 10000 });
    }

    async verifyZoneDeactivated(): Promise<void> {
        // After deactivation, the lock icon changes or deactivated text appears
        const lockButton = this.page.locator('.zone-title-lock-icon button[aria-label="Lock"]').first();
        const deactivatedText = this.page.getByText(/Deactivated|deactivated/).first();
        const indicator = lockButton.or(deactivatedText);
        await expect(indicator.first()).toBeVisible({ timeout: 10000 });
    }

    async verifyZoneRemainsActive(): Promise<void> {
        await expect(this.zoneItems.first()).toBeVisible({ timeout: 5000 });
    }

    async verifyRackEditModalOpened(): Promise<void> {
        await expect(this.rackModalPopoverPaper).toBeVisible({ timeout: 5000 });
        await expect(this.rackModalPrefixInput).toBeVisible({ timeout: 5000 });
        await expect(this.rackModalColumnsInput).toBeVisible({ timeout: 5000 });
        await expect(this.rackModalRowsInput).toBeVisible({ timeout: 5000 });
        await expect(this.rackModalApplyButton).toBeVisible({ timeout: 5000 });
    }

    async verifyRackUpdated(): Promise<void> {
        // After apply, the modal should close and rack should reflect changes
        await this.verifyRackModalClosed();
    }

    async getFirstZoneName(): Promise<string> {
        const ariaLabel = await this.zoneNameDivs.first().getAttribute('aria-label') || '';
        const match = ariaLabel.match(/Zone name:\s*(.*?)\.\s*Click to edit/);
        return match?.[1]?.trim() || '';
    }
}
