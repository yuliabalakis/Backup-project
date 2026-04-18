import { type Locator, expect, type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class AWBDetailsPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    // AWB Details table and rows
    readonly detailsTable: Locator = this.page.locator('.MuiDataGrid-root');
    readonly detailRows: Locator = this.page.locator('.MuiDataGrid-row');

    // Checkbox selectors (MUI custom checkboxes use role="checkbox")
    readonly selectAllCheckbox: Locator = this.page.getByRole('columnheader', { name: /select all|unselect all/i }).getByRole('checkbox');

    getRowCheckbox(rowIndex: number = 0): Locator {
        return this.detailRows.nth(rowIndex).getByRole('checkbox');
    }

    // Print Label button (top of the page, next to heading)
    readonly printLabelButton: Locator = this.page.getByRole('button', { name: 'Print Label' });

    // Print icon (Preview Label)
    getPrintIcon(rowIndex: number = 0): Locator {
        return this.detailRows.nth(rowIndex).locator('[aria-label="Preview Label"]');
    }

    // Print hint tooltip
    readonly printHintTooltip: Locator = this.page.getByRole('tooltip', { name: 'Preview Label' });

    // Column headers (visible without scrolling)
    readonly hawbColumn: Locator = this.page.getByRole('columnheader', { name: 'HAWB' });
    readonly arrivalDateColumn: Locator = this.page.getByRole('columnheader', { name: /Arrival Date/ });
    readonly soNumberColumn: Locator = this.page.getByRole('columnheader', { name: 'SO Number' });
    readonly truckDateColumn: Locator = this.page.getByRole('columnheader', { name: /Truck Date/ });
    readonly statusColumn: Locator = this.page.getByRole('columnheader', { name: 'Status' });
    readonly accountColumn: Locator = this.page.getByRole('columnheader', { name: 'Account' });
    readonly supplierColumn: Locator = this.page.getByRole('columnheader', { name: /Supplier/ });
    readonly brandColumn: Locator = this.page.getByRole('columnheader', { name: 'Brand' });
    readonly productColumn: Locator = this.page.getByRole('columnheader', { name: 'Product' });
    readonly boxTypeColumn: Locator = this.page.getByRole('columnheader', { name: 'Box Type' });

    // Pagination
    readonly footerContainer: Locator = this.page.locator('.MuiDataGrid-footerContainer');
    readonly doubleLeftButton: Locator = this.footerContainer.locator('button').nth(0);
    readonly prevPageButton: Locator = this.footerContainer.locator('button').nth(1);
    readonly nextPageButton: Locator = this.footerContainer.locator('button').nth(2);
    readonly doubleRightButton: Locator = this.footerContainer.locator('button').nth(3);
    readonly pageInput: Locator = this.footerContainer.locator('.MuiOutlinedInput-input').first();
    readonly paginationDropdown: Locator = this.page.locator('[role="combobox"]').filter({ hasText: 'per page' });
    readonly paginationInfo: Locator = this.footerContainer.locator('p').filter({ hasText: /\d+-\d+ of \d+/ });

    // Error messages
    readonly errorMessage: Locator = this.page.getByText('Something went wrong');
    readonly refreshPageButton: Locator = this.page.getByRole('button', { name: 'Refresh Page' });

    // Filter panel
    readonly filterButton: Locator = this.page.getByRole('button', { name: 'Filter' });
    readonly applyFiltersButton: Locator = this.page.getByRole('button', { name: 'Apply Filters' });
    readonly filterByHAWBInput: Locator = this.page.getByPlaceholder('Filter by HAWB');

    // Sorting — click the Sort icon button inside the column header
    readonly truckDateSortButton: Locator = this.page.getByRole('columnheader', { name: /Truck Date/ }).getByRole('button', { name: 'Sort' });
    readonly arrivalDateSortButton: Locator = this.page.getByRole('columnheader', { name: /Arrival Date/ }).getByRole('button', { name: 'Sort' });
    readonly supplierSortButton: Locator = this.page.getByRole('columnheader', { name: /Supplier/ }).getByRole('button', { name: 'Sort' });

    // Popups / notifications
    readonly generatingFilePopup: Locator = this.page.getByText('Print label. Generating file');
    readonly generationFailedPopup: Locator = this.page.getByText(/generation failed/i);
    readonly popupCloseButton: Locator = this.page.locator('.MuiAlert-action button, .MuiSnackbar-root button[aria-label="Close"]');

    // Horizontal scroller (for revealing print icon column)
    readonly virtualScroller: Locator = this.page.locator('.MuiDataGrid-virtualScroller');

    // --- Actions ---

    async selectRow(rowIndex: number = 0): Promise<void> {
        await this.getRowCheckbox(rowIndex).check();
    }

    async unselectRow(rowIndex: number = 0): Promise<void> {
        await this.getRowCheckbox(rowIndex).uncheck();
    }

    async selectMultipleRows(...indices: number[]): Promise<void> {
        for (const index of indices) {
            await this.selectRow(index);
        }
    }

    async clickPrintLabelButton(): Promise<void> {
        await this.printLabelButton.click();
    }

    async clickRowPrintIcon(rowIndex: number = 0): Promise<void> {
        await this.virtualScroller.evaluate(el => el.scrollLeft = el.scrollWidth);
        await this.page.waitForTimeout(500);
        await this.getPrintIcon(rowIndex).first().click();
    }

    async hoverRowPrintIcon(rowIndex: number = 0): Promise<void> {
        await this.virtualScroller.evaluate(el => el.scrollLeft = el.scrollWidth);
        await this.page.waitForTimeout(500);
        await this.getPrintIcon(rowIndex).hover();
    }

    async clickNextPage(): Promise<void> {
        await this.nextPageButton.click();
    }

    async clickPrevPage(): Promise<void> {
        await this.prevPageButton.click();
    }

    async clickLastPage(): Promise<void> {
        await this.doubleRightButton.click();
    }

    async clickFirstPage(): Promise<void> {
        await this.doubleLeftButton.click();
    }

    async enterPageNumber(pageNumber: string): Promise<void> {
        await this.pageInput.click({ clickCount: 3 });
        await this.pageInput.fill(pageNumber);
        await this.pageInput.press('Enter');
    }

    async openPaginationDropdown(): Promise<void> {
        await this.paginationDropdown.click();
    }

    async selectPaginationOption(option: string): Promise<void> {
        await this.openPaginationDropdown();
        await this.page.getByRole('option', { name: option }).click();
    }

    async openFilterPanel(): Promise<void> {
        await this.filterButton.click();
    }

    async applyFilters(): Promise<void> {
        await this.applyFiltersButton.click();
    }

    async filterByHAWB(hawbNumber: string): Promise<void> {
        await this.filterByHAWBInput.fill(hawbNumber);
    }

    async clearHAWBFilter(): Promise<void> {
        await this.filterByHAWBInput.clear();
    }

    async sortByTruckDate(): Promise<void> {
        await this.truckDateSortButton.click();
    }

    async sortByArrivalDate(): Promise<void> {
        await this.arrivalDateSortButton.click();
    }

    async sortBySupplier(): Promise<void> {
        await this.supplierSortButton.click();
    }

    async closeErrorPopup(): Promise<void> {
        await this.popupCloseButton.first().click();
    }

    // --- Assertions ---

    async verifyAWBDetailsPage(): Promise<void> {
        await expect(this.detailsTable).toBeVisible({ timeout: 30000 });
        // Wait for rows to load so button state is settled
        await expect(this.detailRows.first()).toBeVisible({ timeout: 15000 });
    }

    async verifyAllColumnsPresent(): Promise<void> {
        await this.assertions.verifyMultipleElementsAreVisible(
            this.hawbColumn,
            this.arrivalDateColumn,
            this.soNumberColumn,
            this.truckDateColumn,
            this.statusColumn,
            this.accountColumn,
            this.supplierColumn,
            this.brandColumn,
            this.productColumn,
            this.boxTypeColumn
        );
    }

    async verifyPrintLabelButtonDisabled(): Promise<void> {
        await expect(this.printLabelButton).toBeDisabled({ timeout: 10000 });
    }

    async verifyPrintLabelButtonEnabled(): Promise<void> {
        await expect(this.printLabelButton).toBeEnabled({ timeout: 10000 });
    }

    async verifyNoRowsSelected(): Promise<void> {
        // All checkboxes should show "Select row" (unchecked), not "Unselect row" (checked)
        const checkedBoxes = this.detailRows.getByRole('checkbox', { checked: true });
        await expect(checkedBoxes).toHaveCount(0);
    }

    async verifyGeneratingFilePopup(): Promise<void> {
        await expect(this.generatingFilePopup).toBeVisible({ timeout: 10000 });
    }

    async verifyGenerationFailedPopup(): Promise<void> {
        await expect(this.generationFailedPopup).toBeVisible({ timeout: 10000 });
    }

    async verifyGenerationFailedPopupHidden(): Promise<void> {
        await expect(this.generationFailedPopup).not.toBeVisible();
    }
}
