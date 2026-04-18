import { type Locator } from '@playwright/test';
import { BasePage } from './base-page';
import { URLs } from '../constants/urls';

export class SignInPage extends BasePage {
    readonly signInButton: Locator = this.page.getByRole('button', { name: 'Sign in' });
    readonly emailField: Locator = this.page.getByRole('textbox', { name: 'Email address' });
    readonly passwordField: Locator = this.page.getByRole('textbox', { name: 'Password' });
    readonly continueButton: Locator = this.page.locator('button[data-action-button-primary="true"]');
    readonly logOutButton: Locator = this.page.getByRole('menuitem', { name: 'Log out' });
    readonly userInfoHeader: Locator = this.page.getByRole('button', { name: 'test@test.com' });
    

    // Assertions
    async verifySignInPage(): Promise<void> {
        await this.assertions.verifyElementIsVisible(this.signInButton)
        await this.assertions.verifyCurrentUrlIs(URLs.signInUrl)
    }

     // Actions
    async authorizeTheUser(): Promise<void> {
        await this.signInButton.click()
        await this.emailField.waitFor({ state: 'visible', timeout: 30000 })
        await this.emailField.fill('test@test.com')
        await this.passwordField.fill('Asik35@35piu')
        await this.continueButton.click({ timeout: 60000 })
        await this.page.waitForLoadState('domcontentloaded')
    }

     async unauthorizeTheUser(): Promise<void> {
        await this.userInfoHeader.click()
        await this.logOutButton.click()
    }
}