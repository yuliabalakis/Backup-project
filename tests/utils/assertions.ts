import { expect, Locator, Page } from '@playwright/test';

export class Assertions {
    protected readonly page: Page

    constructor(page: Page) {
        this.page = page
    }

    async verifyElementIsVisible(element: Locator): Promise<void> {
        await element.scrollIntoViewIfNeeded()
        await expect(element).toBeVisible()
    }

    async verifyMultipleElementsAreVisible(...args: Locator[]): Promise<void> {
        for (const element of args) {
            await this.verifyElementIsVisible(element);
        }
    }

    async verifyCurrentUrlIs(expectedUrl: string): Promise<void> {
        await expect(this.page).toHaveURL(expectedUrl)
    }

    async verifyElementHasText(element: Locator, value: string): Promise<void> {
        await element.scrollIntoViewIfNeeded()
        await expect(element).toHaveText(value)
    }
}