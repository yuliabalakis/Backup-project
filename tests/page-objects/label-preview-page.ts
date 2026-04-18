import { type Locator, expect } from '@playwright/test';
import { BasePage } from './base-page';

export class LabelPreviewPage extends BasePage {
    // Label images (alt text: "Label 0", "Label 1", etc.)
    readonly labelItems: Locator = this.page.locator('img[alt^="Label"]');

    // Loading indicator
    readonly progressBar: Locator = this.page.locator('[role="progressbar"]');

    // Error and notification popups
    readonly generationFailedPopup: Locator = this.page.getByText(/generation failed|error|unable to generate/i);
    readonly noLabelsPopup: Locator = this.page.getByText(/no labels|no data/i);

    // Assertions
    async verifyLabelPreviewPage(): Promise<void> {
        await expect(this.labelItems.first()).toBeVisible({ timeout: 30000 });
    }

    async verifyLabelsAreGenerated(expectedCount: number = 5): Promise<void> {
        await expect(this.labelItems).toHaveCount(expectedCount);
    }

    async verifyGenerationFailedPopup(): Promise<void> {
        await expect(this.generationFailedPopup).toBeVisible({ timeout: 10000 });
    }

    async verifyNoLabelsPopup(): Promise<void> {
        await expect(this.noLabelsPopup).toBeVisible({ timeout: 10000 });
    }
}
