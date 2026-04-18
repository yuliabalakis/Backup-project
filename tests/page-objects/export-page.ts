import { type Locator, expect } from '@playwright/test';
import { BasePage } from './base-page';

export class ExportPage extends BasePage {
    // Export button on AWB Summary page
    readonly exportButton: Locator = this.page.getByRole('button', { name: 'Export' });

    // Error popup when export exceeds 5,000 items
    readonly exportErrorPopup: Locator = this.page.getByText('Export is limited to 5,000');
    readonly exportErrorPopupCloseButton: Locator = this.page.locator('.MuiAlert-root svg.material-symbols_close, .MuiSnackbar-root button, .MuiAlert-action button').first();

    // Actions
    async clickExport(): Promise<void> {
        await this.exportButton.click();
    }

    async closeExportErrorPopup(): Promise<void> {
        await this.exportErrorPopupCloseButton.click();
    }

    // Assertions
    async verifyExportButtonIsVisible(): Promise<void> {
        await expect(this.exportButton).toBeVisible();
    }

    async verifyExportErrorPopupIsVisible(): Promise<void> {
        await expect(this.exportErrorPopup).toBeVisible();
    }

    async verifyExportErrorPopupIsClosed(): Promise<void> {
        await expect(this.exportErrorPopup).not.toBeVisible();
    }
}
