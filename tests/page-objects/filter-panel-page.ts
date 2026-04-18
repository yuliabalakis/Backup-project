import { type Locator, expect } from '@playwright/test';
import { BasePage } from './base-page';

export class FilterPanelPage extends BasePage {
    // Filter button on AWB Summary page
    readonly filterButton: Locator = this.page.getByRole('button', { name: 'Filter' });

    // Filter panel (dialog element)
    readonly filterPanel: Locator = this.page.getByRole('dialog');
    readonly filterPanelCloseButton: Locator = this.page.getByRole('dialog').locator('svg.material-symbols_close');

    // Filter panel buttons
    readonly resetAllButton: Locator = this.page.getByRole('button', { name: 'Reset All' });
    readonly applyFiltersButton: Locator = this.page.getByRole('button', { name: 'Apply Filters' });

    // Accordion buttons (scoped to dialog)
    readonly airlineAccordion: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'Airline' });
    readonly locationAccordion: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'Location' });
    readonly shipDateAccordion: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'Ship Date' });
    readonly soNumberAccordion: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'SO Number' });
    readonly shipViaAccordion: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'Ship Via' });

    // Ship Date section (From/To labels and datepicker buttons)
    readonly shipDateFromLabel: Locator = this.page.getByRole('heading', { name: 'Ship Date' }).locator('..').getByText('From', { exact: true });
    readonly shipDateToLabel: Locator = this.page.getByRole('heading', { name: 'Ship Date' }).locator('..').getByText('To', { exact: true });
    readonly shipDateFromDatepickerButton: Locator = this.page.getByRole('heading', { name: 'Ship Date' }).locator('..').getByRole('button', { name: 'Choose date' }).first();
    readonly shipDateToDatepickerButton: Locator = this.page.getByRole('heading', { name: 'Ship Date' }).locator('..').getByRole('button', { name: 'Choose date' }).nth(1);
    readonly shipDateFromMonthSpinbutton: Locator = this.page.getByRole('heading', { name: 'Ship Date' }).locator('..').getByRole('spinbutton', { name: 'Month' }).first();
    readonly shipDateToMonthSpinbutton: Locator = this.page.getByRole('heading', { name: 'Ship Date' }).locator('..').getByRole('spinbutton', { name: 'Month' }).nth(1);

    // SO Number input and Add button
    readonly soNumberInput: Locator = this.page.getByRole('dialog').getByPlaceholder('Type SO Number');
    readonly soNumberAddButton: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'Add' });

    // Applied filter chips (only deletable ones, not SO Number "+N" chips in table)
    readonly appliedFilterChips: Locator = this.page.locator('.MuiChip-deletable');

    // Messages
    readonly noResultsMessage: Locator = this.page.getByText('No results found');
    readonly errorMessage: Locator = this.page.getByText('Something went wrong');
    readonly refreshPageButton: Locator = this.page.getByRole('button', { name: 'Refresh Page' });

    // Datepicker popover (MUI v6 uses MuiPickerPopper-root)
    readonly datepicker: Locator = this.page.getByRole('dialog').last();

    // AWB Details filter accordions
    readonly supplierAccordion: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'Suppliers' });
    readonly brandAccordion: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'Brands' });
    readonly accountAccordion: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'Accounts' });
    readonly productAccordion: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'Products' });
    readonly boxTypeAccordion: Locator = this.page.getByRole('dialog').getByRole('button', { name: 'Box Types' });

    // Search inputs for Account and Product accordions
    readonly accountSearchInput: Locator = this.page.getByRole('dialog').getByPlaceholder('Search Account');
    readonly productSearchInput: Locator = this.page.getByRole('dialog').getByPlaceholder('Search Product');

    // Get checkboxes within a specific accordion section
    getAccordionCheckboxes(accordionName: string): Locator {
        return this.page.getByRole('heading', { name: accordionName }).locator('..').getByRole('checkbox');
    }

    // Actions
    async openFilterPanel(): Promise<void> {
        await this.filterButton.click();
        await expect(this.filterPanel).toBeVisible();
    }

    async closeFilterPanel(): Promise<void> {
        await this.filterPanelCloseButton.click();
    }

    async openAccordion(accordion: Locator): Promise<void> {
        await accordion.click();
    }

    async applyFilters(): Promise<void> {
        await this.applyFiltersButton.click();
    }

    async resetAllFilters(): Promise<void> {
        await this.resetAllButton.click();
    }

    async enterSONumber(soNumber: string): Promise<void> {
        await this.soNumberInput.fill(soNumber);
    }

    async clickAddSONumber(): Promise<void> {
        await this.soNumberAddButton.scrollIntoViewIfNeeded();
        await this.soNumberAddButton.click();
    }

    async addSONumber(soNumber: string): Promise<void> {
        await this.enterSONumber(soNumber);
        await this.clickAddSONumber();
    }

    async removeAppliedFilterChip(index: number): Promise<void> {
        const chip = this.appliedFilterChips.nth(index);
        const deleteIcon = chip.locator('.MuiChip-deleteIcon, .MuiSvgIcon-root');
        await deleteIcon.click();
    }

    async searchAccount(text: string): Promise<void> {
        await this.accountSearchInput.fill(text);
    }

    async searchProduct(text: string): Promise<void> {
        await this.productSearchInput.fill(text);
    }

    // Assertions
    async verifyFilterPanelIsOpen(): Promise<void> {
        await expect(this.filterPanel).toBeVisible();
    }

    async verifyFilterPanelIsClosed(): Promise<void> {
        await expect(this.filterPanel).not.toBeVisible();
    }

    async verifyAllAccordionsPresented(): Promise<void> {
        await this.assertions.verifyMultipleElementsAreVisible(
            this.airlineAccordion,
            this.locationAccordion,
            this.shipDateAccordion,
            this.soNumberAccordion,
            this.shipViaAccordion
        );
    }

    async verifyAWBDetailsAccordionsPresented(): Promise<void> {
        await this.assertions.verifyMultipleElementsAreVisible(
            this.supplierAccordion,
            this.brandAccordion,
            this.soNumberAccordion,
            this.accountAccordion,
            this.productAccordion,
            this.boxTypeAccordion
        );
    }

    async verifyFilterPanelButtons(): Promise<void> {
        await this.assertions.verifyMultipleElementsAreVisible(
            this.resetAllButton,
            this.applyFiltersButton
        );
    }
}
