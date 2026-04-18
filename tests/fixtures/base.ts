import { test as base } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { SignInPage } from '../page-objects/login-page';
import { AWBSummaryPage } from '../page-objects/awb-summary-page';
import { FilterPanelPage } from '../page-objects/filter-panel-page';
import { ExportPage } from '../page-objects/export-page';
import { LabelPreviewPage } from '../page-objects/label-preview-page';
import { CommentsPage } from '../page-objects/comments-page';
import { AWBDetailsPage } from '../page-objects/awb-details-page';
import { WarehouseConfigPage } from '../page-objects/warehouse-config-page';


export type Fixtures = {
    basePage: BasePage
    signInPage: SignInPage
    awbSummaryPage: AWBSummaryPage
    awbDetailsPage: AWBDetailsPage
    filterPanelPage: FilterPanelPage
    exportPage: ExportPage
    labelPreviewPage: LabelPreviewPage
    commentsPage: CommentsPage
    warehouseConfigPage: WarehouseConfigPage
}

export const test = base.extend<Fixtures>({
    basePage: async ({ page }, use) => {
        await use(new BasePage(page))
    },
    signInPage: async ({ page }, use) => {
        await use(new SignInPage(page))
    },
    awbSummaryPage: async ({ page }, use) => {
        await use(new AWBSummaryPage(page))
    },
    filterPanelPage: async ({ page }, use) => {
        await use(new FilterPanelPage(page))
    },
    exportPage: async ({ page }, use) => {
        await use(new ExportPage(page))
    },
    awbDetailsPage: async ({ page }, use) => {
        await use(new AWBDetailsPage(page))
    },
    labelPreviewPage: async ({ page }, use) => {
        await use(new LabelPreviewPage(page))
    },
    commentsPage: async ({ page }, use) => {
        await use(new CommentsPage(page))
    },
    warehouseConfigPage: async ({ page }, use) => {
        await use(new WarehouseConfigPage(page))
    },
})