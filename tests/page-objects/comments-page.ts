import { type Locator, expect, type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class CommentsPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    // Comments drawer (right-side panel, distinct from left nav drawer)
    readonly commentsDrawer: Locator = this.page.locator('.MuiDrawer-anchorRight');
    readonly commentsDrawerHeader: Locator = this.commentsDrawer.getByRole('heading');

    // Comments icon in AWB row - the button with comment count next to the AWB link in the first gridcell
    getCommentsIcon(rowIndex: number = 0): Locator {
        return this.page.locator('.MuiDataGrid-row').nth(rowIndex).locator('[role="gridcell"]').first().locator('button').first();
    }

    // Comments list container and individual comment items inside the drawer
    readonly commentsListContainer: Locator = this.commentsDrawer.locator('[role="dialog"] > div').last();
    readonly commentsList: Locator = this.commentsListContainer.locator('> div');
    readonly commentsCount: Locator = this.commentsDrawerHeader;

    // Comment details
    getCommentAuthor(commentIndex: number = 0): Locator {
        return this.commentsList.nth(commentIndex).locator('> div').first().locator('p').first();
    }

    getCommentTimestamp(commentIndex: number = 0): Locator {
        return this.commentsList.nth(commentIndex).locator('.MuiTypography-caption').first();
    }

    getCommentText(commentIndex: number = 0): Locator {
        return this.commentsList.nth(commentIndex).locator('> p').first();
    }

    // Comment input and submit
    readonly commentInputField: Locator = this.commentsDrawer.getByPlaceholder(/add comment/i);
    readonly commentButton: Locator = this.commentsDrawer.getByRole('button', { name: /add/i });

    // Ellipsis menu and delete
    getEllipsisButton(commentIndex: number = 0): Locator {
        return this.commentsList.nth(commentIndex).locator('button.MuiIconButton-root').first();
    }

    readonly deleteIcon: Locator = this.page.getByRole('menuitem', { name: /delete/i }).or(this.page.locator('[aria-label*="delete" i], [class*="delete"]')).first();

    // Delete confirmation dialog
    readonly deleteConfirmDialog: Locator = this.page.locator('.MuiDialog-root');
    readonly deleteConfirmTitle: Locator = this.deleteConfirmDialog.getByText('Delete comment');
    readonly deleteConfirmMessage: Locator = this.deleteConfirmDialog.getByText('Are you sure you want to delete this comment?');
    readonly confirmDeleteButton: Locator = this.deleteConfirmDialog.getByRole('button', { name: /delete/i });
    readonly cancelDeleteButton: Locator = this.deleteConfirmDialog.getByRole('button', { name: /cancel/i });

    // Close button for the drawer
    readonly closeDrawerButton: Locator = this.commentsDrawer.locator('img[cursor="pointer"], [class*="close"]').first();

    // Error popups
    readonly unableToLoadCommentsMessage: Locator = this.page.getByText('No comments yet')
    readonly unableToDeleteCommentPopup: Locator = this.page.getByText('Unable to delete comment');

    // No comments state
    readonly noCommentsMessage: Locator = this.commentsDrawer.getByText('No comments yet');

    // Scrollbar - reuse the comments list container as the scrollable element
    readonly commentsScrollContainer: Locator = this.commentsListContainer;

    // === Assertions ===

    async verifyCommentsDrawerIsOpen(): Promise<void> {
        await expect(this.commentsDrawer).toBeVisible();
    }

    async verifyCommentsDrawerIsClosed(): Promise<void> {
        await expect(this.commentsDrawer).not.toBeVisible();
    }

    async verifyCommentsCountInHeader(): Promise<void> {
        await expect(this.commentsDrawerHeader).toBeVisible();
        await expect(this.commentsDrawerHeader).toContainText(/Comments\s*\(\d+\)/);
    }

    async verifyCommentDetails(commentIndex: number = 0): Promise<void> {
        await expect(this.getCommentAuthor(commentIndex)).toBeVisible();
        await expect(this.getCommentTimestamp(commentIndex)).toBeVisible();
        await expect(this.getCommentText(commentIndex)).toBeVisible();
    }

    async verifyCommentInputAndButton(): Promise<void> {
        await expect(this.commentInputField).toBeVisible();
        await expect(this.commentButton).toBeVisible();
    }

    async verifyCommentInputIsCleared(): Promise<void> {
        await expect(this.commentInputField).toHaveValue('');
    }

    async verifyDeleteConfirmationDialog(): Promise<void> {
        await expect(this.deleteConfirmTitle).toBeVisible();
        await expect(this.deleteConfirmMessage).toBeVisible();
        await expect(this.confirmDeleteButton).toBeVisible();
        await expect(this.cancelDeleteButton).toBeVisible();
    }

    // === Actions ===

    async clickCommentsIcon(rowIndex: number = 0): Promise<void> {
        const icon = this.getCommentsIcon(rowIndex);
        await icon.click();
    }

    async enterComment(text: string): Promise<void> {
        await this.commentInputField.fill(text);
    }

    async clickCommentButton(): Promise<void> {
        await this.commentButton.click();
    }

    async clickEllipsisButton(commentIndex: number = 0): Promise<void> {
        await this.getEllipsisButton(commentIndex).click();
    }

    async clickDeleteIcon(): Promise<void> {
        await this.deleteIcon.click();
    }

    async clickConfirmDelete(): Promise<void> {
        await this.confirmDeleteButton.click();
    }

    async clickCancelDelete(): Promise<void> {
        await this.cancelDeleteButton.click();
    }

    async getCommentsListCount(): Promise<number> {
        return await this.commentsList.count();
    }
}
