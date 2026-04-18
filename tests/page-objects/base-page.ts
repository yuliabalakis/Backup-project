import { Page } from '@playwright/test';
import { Assertions } from '../utils/assertions';
import { Actions } from '../utils/actions';

export class BasePage {
    protected page: Page
      readonly actions: Actions
      readonly assertions: Assertions

    constructor(page: Page) {
        this.page = page
        this.actions = new Actions(page)
        this.assertions = new Assertions(page)
    }
}