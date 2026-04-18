import { Locator, Page, expect } from '@playwright/test';

export class Actions {
    protected page: Page

    constructor(page: Page) {
        this.page = page
    }

    async clearTokenAndRefresh(tokenKey: string = 'authToken'): Promise<void> {
        await this.page.evaluate((key) => {
            localStorage.removeItem(key);
        }, tokenKey);
        await this.page.reload({ waitUntil: 'networkidle' });
    }
}