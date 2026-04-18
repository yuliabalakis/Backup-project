import { type Locator, expect, type Page } from '@playwright/test';
import { BasePage } from './base-page';
import { URLs } from '../constants/urls';

export class AWBSummaryPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    // Search field
    readonly searchByAWBMasterInput: Locator = this.page.getByPlaceholder('Search by AWB Master');
    readonly searchInputCrossButton: Locator = this.page.locator('.material-symbols.material-symbols_close_small');

    readonly paginationDropdown: Locator = this.page.locator('[role="combobox"]').filter({ hasText: 'per page' });
    readonly awbTable: Locator = this.page.locator('.MuiDataGrid-root');
    readonly awbMasterColumn: Locator = this.page.getByRole('columnheader', { name: 'AWB Master' });
    readonly airlineColumn: Locator = this.page.getByRole('columnheader', { name: 'Airline' });
    readonly locationColumn: Locator = this.page.getByRole('columnheader', { name: 'Location' });
    readonly shipDateColumn: Locator = this.page.getByRole('columnheader', { name: 'Ship Date' });
    readonly arrivalDateColumn: Locator = this.page.getByRole('columnheader', { name: 'Arrival Date' });
    readonly farmShippedColumn: Locator = this.page.getByRole('columnheader', { name: 'Farm Shipped' });
    readonly receivedWHColumn: Locator = this.page.getByRole('columnheader', { name: 'Received WH' });
    readonly shippedWHColumn: Locator = this.page.getByRole('columnheader', { name: 'Shipped WH' });
    readonly boxesTotalColumn: Locator = this.page.getByRole('columnheader', { name: 'Boxes Total' });
    readonly fbeColumn: Locator = this.page.getByRole('columnheader', { name: 'FBE' });
    readonly soNumberColumn: Locator = this.page.getByRole('columnheader', { name: 'SO Number' });
    readonly shipViaColumn: Locator = this.page.getByRole('columnheader', { name: 'Ship Via' });

    // AWB Number link (first gridcell link in each row)
    getAWBNumberLink(rowIndex: number = 0): Locator {
        return this.awbRows.nth(rowIndex).locator('[role="gridcell"]').first().locator('a');
    }

    async clickAWBNumber(rowIndex: number = 0): Promise<void> {
        const link = this.getAWBNumberLink(rowIndex);
        await expect(link).toBeVisible({ timeout: 10000 });
        await link.click();
    }

    // Print icon link (Preview Label)
    getPrintIcon(rowIndex: number = 0): Locator {
        return this.awbRows.nth(rowIndex).locator('a[aria-label="Preview Label"]');
    }

    // Ship Date sort button
    readonly shipDateSortButton: Locator = this.page.locator('button[aria-label="Sort"][field="shippingDate"]');

    // Ship Date cells
    readonly shipDateCells: Locator = this.page.locator('[data-field="shippingDate"][role="gridcell"]');

    // SO Number "+N" indicator (MuiChip)
    readonly soNumberPlusNChip: Locator = this.page.locator('[data-field="salesOrderNumber"] .MuiChip-root').first();
    readonly soNumberPopover: Locator = this.page.locator('.MuiPopover-root, .MuiPopper-root').first();

    // Pagination dropdown (MUI Select combobox)
    readonly paginationOption10: Locator = this.page.getByRole('option', { name: '10 per page' });
    readonly paginationOption25: Locator = this.page.getByRole('option', { name: '25 per page' });
    readonly paginationOption50: Locator = this.page.getByRole('option', { name: '50 per page' });
    readonly paginationOption100: Locator = this.page.getByRole('option', { name: '100 per page' });

    // Page navigator (MUI DataGrid footer)
    readonly footerContainer: Locator = this.page.locator('.MuiDataGrid-footerContainer');
    readonly doubleLeftButton: Locator = this.footerContainer.locator('button').nth(0);
    readonly singleLeftButton: Locator = this.footerContainer.locator('button').nth(1);
    readonly singleRightButton: Locator = this.footerContainer.locator('button').nth(2);
    readonly doubleRightButton: Locator = this.footerContainer.locator('button').nth(3);
    readonly pageInput: Locator = this.footerContainer.locator('.MuiOutlinedInput-input').first();
    readonly paginationInfo: Locator = this.footerContainer.locator('p').filter({ hasText: /\d+-\d+ of \d+/ });

    // AWB rows (MUI DataGrid)
    readonly awbRows: Locator = this.page.locator('.MuiDataGrid-row');

    // Horizontal scroller
    readonly virtualScroller: Locator = this.page.locator('.MuiDataGrid-virtualScroller');

    // Arrival Date cells and datepicker
    readonly arrivalDateCells: Locator = this.page.locator('[data-field="arrivalDate"][role="gridcell"]');
    readonly datepicker: Locator = this.page.locator('.MuiDateCalendar-root');
    readonly commentInput: Locator = this.page.getByPlaceholder('Comment');
    readonly successPopup: Locator = this.page.getByText('Arrival Date updated');
    readonly errorPopup: Locator = this.page.getByText('Unable to save');
    readonly popupCloseButton: Locator = this.page.locator('.MuiAlert-action button, .MuiSnackbar-root button[aria-label="Close"]');

    // Messages
    readonly noResultsMessage: Locator = this.page.getByText('No results found');
    readonly errorMessage: Locator = this.page.getByText('Something went wrong');
    readonly refreshPageButton: Locator = this.page.getByRole('button', { name: 'Refresh Page' });

    // Assertions
    async verifyAWBSummaryPage(): Promise<void> {
        await expect(this.page).toHaveURL(URLs.awbSummaryUrl, { timeout: 30000 });
        await expect(this.awbTable).toBeVisible({ timeout: 10000 });
    }

     async verifyDefaultElementsOnAWBSummaryPage(): Promise<void> {
        await expect(this.paginationDropdown).toHaveText('10 per page');
        await this.assertions.verifyElementIsVisible(this.awbTable);
        await this.assertions.verifyMultipleElementsAreVisible(
            this.awbMasterColumn,
            this.airlineColumn,
            this.locationColumn,
            this.shipDateColumn,
            this.arrivalDateColumn,
            this.farmShippedColumn,
            this.receivedWHColumn,
            this.shippedWHColumn,
            this.boxesTotalColumn,
            this.fbeColumn,
            this.soNumberColumn,
            this.shipViaColumn
        );
    }

    async verifyAwbRowCount(expectedCount: number): Promise<void> {
        await expect(this.awbRows).toHaveCount(expectedCount);
    }

    // Actions
    async clickShipDateSort(): Promise<void> {
        await this.shipDateSortButton.click();
    }

    async openPaginationDropdown(): Promise<void> {
        await this.paginationDropdown.click();
    }

    async selectPaginationOption(option: string): Promise<void> {
        await this.openPaginationDropdown();
        await this.page.getByRole('option', { name: option }).click();
    }

    async clickNextPage(): Promise<void> {
        await this.singleRightButton.click();
    }

    async clickPrevPage(): Promise<void> {
        await this.singleLeftButton.click();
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

    async searchByAWBMaster(value: string): Promise<void> {
        await this.searchByAWBMasterInput.click();
        await this.searchByAWBMasterInput.fill(value);
    }

    async clearSearch(): Promise<void> {
        await this.searchByAWBMasterInput.click();
        await this.searchByAWBMasterInput.fill('');
    }

    async clickRefreshPage(): Promise<void> {
        await this.refreshPageButton.click();
    }

    async clickCrossButton(): Promise<void> {
        await this.searchInputCrossButton.click();
    }

    // Arrival Date actions
    async clickArrivalDateCell(rowIndex: number = 0): Promise<void> {
        await this.arrivalDateCells.nth(rowIndex).click();
    }

    async getArrivalDateText(rowIndex: number = 0): Promise<string> {
        return (await this.arrivalDateCells.nth(rowIndex).textContent()) ?? '';
    }

    async getShipDateText(rowIndex: number = 0): Promise<string> {
        return (await this.shipDateCells.nth(rowIndex).textContent()) ?? '';
    }

    async selectDateFromDatepicker(dayName: string): Promise<void> {
        await this.datepicker.getByRole('gridcell', { name: dayName, exact: true }).first().click();
    }

    async closeDatepickerByClickingOutside(): Promise<void> {
        await this.awbMasterColumn.click(); // Click on a non-interactive element to close the datepicker
    }

    async enterComment(text: string): Promise<void> {
        await this.commentInput.fill(text);
    }

    async closePopup(): Promise<void> {
        await this.popupCloseButton.first().click();
    }

    async clickPrintLabel(rowIndex: number = 0): Promise<void> {
        // Scroll the grid horizontally to reveal the print icon column (hidden by column virtualization)
        await this.virtualScroller.evaluate(el => el.scrollLeft = el.scrollWidth);
        await this.page.waitForTimeout(500);
        const printIcon = this.getPrintIcon(rowIndex);
        await printIcon.click();
    }
}
