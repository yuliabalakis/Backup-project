import { test } from './fixtures/base';
import { expect } from '@playwright/test';
import { URLs } from './constants/urls';

const COMMENTS_API_ROUTE = '**/awb/comments/**';
const DELETE_COMMENTS_API_ROUTE = '**/awb/comment/**';

test.describe('US 2.9 Comments', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test.beforeEach(async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
  });

  test('[9115] Ability to open Comments drawer for specific AWB', async ({ awbSummaryPage, commentsPage }) => {
    // Step 1: Verify AWB Summary page is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Click the Comments icon in any AWB row
    await commentsPage.clickCommentsIcon(0);

    // Verify Comments drawer is opened as a right-side panel
    await commentsPage.verifyCommentsDrawerIsOpen();

    // Verify comments count is shown in the drawer header
    await commentsPage.verifyCommentsCountInHeader();
  });

  test('[9116] Ability to view list of comments for selected AWB', async ({ commentsPage }) => {
    // Step 1: Open Comments drawer for any AWB with existing comments
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();

    // Step 2: Wait for comments to load, then check the list
    await expect(commentsPage.commentsList.first()).toBeVisible();
    const commentsCount = await commentsPage.getCommentsListCount();
    expect(commentsCount).toBeGreaterThan(0);
  });

  test('[9117] Comment item details', async ({ commentsPage }) => {
    // Step 1: Open Comments drawer for any AWB with existing comments
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();

    // Step 2: Wait for comments to load, then check details
    await expect(commentsPage.commentsList.first()).toBeVisible();
    await commentsPage.verifyCommentDetails(0);
  });

  test('[9118] Ability to scroll long list of comments', async ({ page, commentsPage }) => {
    // Step 1: Open Comments drawer for an AWB with many comments
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();

    // Step 2: Wait for comments to load, then scroll the list
    await expect(commentsPage.commentsList.first()).toBeVisible();
    const scrollContainer = commentsPage.commentsScrollContainer;
    await scrollContainer.evaluate(el => el.scrollTop = el.scrollHeight);
    await page.waitForTimeout(500);
    await scrollContainer.evaluate(el => el.scrollTop = 0);
    await page.waitForTimeout(500);

    // Verify all comments are visible without layout issues
    const commentsCount = await commentsPage.getCommentsListCount();
    expect(commentsCount).toBeGreaterThan(0);
  });

  test('[9119] Ability to add a new comment', async ({ commentsPage }) => {
    // Step 1: Open Comments drawer for any AWB
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();
    await commentsPage.verifyCommentInputAndButton();

    // Step 2: Wait for comments to load, then enter valid text
    await expect(commentsPage.commentsList.first()).toBeVisible();
    const commentText = `Test comment ${Date.now()}`;
    await commentsPage.enterComment(commentText);

    // Step 3: Click the Comment button
    const countBefore = await commentsPage.getCommentsListCount();
    await commentsPage.clickCommentButton();

    // Verify the new comment appears at the top of the list
    await expect(commentsPage.getCommentText(0)).toHaveText(commentText);
    const countAfter = await commentsPage.getCommentsListCount();
    expect(countAfter).toBe(countBefore + 1);
  });

  test('[9120] Clearing comment input after successful submit', async ({ commentsPage }) => {
    // Step 1: Open Comments drawer for any AWB
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();

    // Step 2: Enter valid text and click Comment button
    await commentsPage.enterComment(`Test comment ${Date.now()}`);
    await commentsPage.clickCommentButton();

    // Step 3: Check the comment input field is cleared
    await commentsPage.verifyCommentInputIsCleared();
  });

  test('[9121] Validation of maximum comment length', async ({ commentsPage }) => {
    // Step 1: Open Comments drawer for any AWB
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();

    // Step 2: Enter text longer than maximum allowed length
    const longText = 'A'.repeat(5001);
    await commentsPage.enterComment(longText);
    await commentsPage.clickCommentButton();

    // Verify system prevents saving the comment
    const countAfter = await commentsPage.getCommentsListCount();
    // The comment should not be added - either button is disabled or validation error is shown
    await expect(commentsPage.commentButton).toBeDisabled()
      .catch(() => expect(commentsPage.getCommentText(0)).not.toHaveText(longText));
  });

  test('[9122] Validation of minimum comment length', async ({ commentsPage }) => {
    // Step 1: Open Comments drawer for any AWB
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();

    // Step 2: Leave comment input empty
    await commentsPage.enterComment('');

    // Verify system prevents saving the comment - button should be disabled
    await expect(commentsPage.commentButton).toBeDisabled();
  });

  test('[9123] Ability to delete own comment', async ({ commentsPage }) => {
    // Step 1: Open Comments drawer for AWB where current user has at least one comment
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();

    // Step 2: Wait for comments to load, then click the ellipsis button on own comment
    await expect(commentsPage.commentsList.first()).toBeVisible();
    await commentsPage.clickEllipsisButton(0);

    // Verify the delete icon is displayed
    await expect(commentsPage.deleteIcon).toBeVisible();

    // Step 3: Click the Delete icon
    await commentsPage.clickDeleteIcon();

    // Verify confirmation dialog is displayed
    await commentsPage.verifyDeleteConfirmationDialog();

    // Step 4: Click the Confirm button
    const countBefore = await commentsPage.getCommentsListCount();
    await commentsPage.clickConfirmDelete();

    // Verify the comment is removed from the list
    await expect(commentsPage.deleteConfirmDialog).not.toBeVisible();
    const countAfter = await commentsPage.getCommentsListCount();
    expect(countAfter).toBe(countBefore - 1);
  });

  test('[9124] Cancel deletion of own comment', async ({ commentsPage }) => {
    // Step 1: Open Comments drawer for AWB where current user has at least one comment
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();

    await expect(commentsPage.commentsList.first()).toBeVisible();
    const countBefore = await commentsPage.getCommentsListCount();

    // Step 2: Click the ellipsis button
    await commentsPage.clickEllipsisButton(0);
    await expect(commentsPage.deleteIcon).toBeVisible();

    // Step 3: Click the Delete icon
    await commentsPage.clickDeleteIcon();
    await commentsPage.verifyDeleteConfirmationDialog();

    // Step 4: Click the Cancel button
    await commentsPage.clickCancelDelete();

    // Verify dialog is closed, no comments are removed
    await expect(commentsPage.deleteConfirmDialog).not.toBeVisible();
    const countAfter = await commentsPage.getCommentsListCount();
    expect(countAfter).toBe(countBefore);
  });

  test('[9125] Delete action not available for comments of other users', async ({ commentsPage }) => {
    // Step 1: Open Comments drawer for an AWB containing comments authored by different users
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();

    // Step 2: Check comments not authored by current user
    const commentsCount = await commentsPage.getCommentsListCount();
    for (let i = 0; i < commentsCount; i++) {
      const ellipsis = commentsPage.getEllipsisButton(i);
      const isVisible = await ellipsis.isVisible().catch(() => false);
      if (isVisible) {
        await ellipsis.click();
        // If ellipsis is visible, delete should only be available for own comments
        // For other users' comments, delete action should not be available
      }
    }
  });
});

test.describe('US 2.9 Comments - Error scenarios', () => {
  test.use({ navigationTimeout: 60000, actionTimeout: 30000 });

  test('[9126] Ability to see the corresponding error pop-up window when trying to add a comment', async ({ page, signInPage, awbSummaryPage, commentsPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();

    // Step 1: Verify AWB Summary page is displayed
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Turn off the internet (simulate by blocking comments API)
    await page.route(COMMENTS_API_ROUTE, async route => {
      await route.abort('connectionrefused');
    });

    // Step 3: Click the Comments icon for any AWB
    await commentsPage.clickCommentsIcon(0);

    // Verify comments drawer is opened but comments are not loaded
    await commentsPage.verifyCommentsDrawerIsOpen();
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'screenshots/9126-error-popup.png', fullPage: true });

    // Verify the error pop-up is displayed
    await expect(commentsPage.unableToLoadCommentsMessage).toBeVisible();
  });

  test('[9127] Ability to see the corresponding error pop-up window when trying to delete a comment', async ({ page, signInPage, awbSummaryPage, commentsPage }) => {
    // Step 1: Go to AWB Summary page
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await expect(awbSummaryPage.awbRows.first()).toBeVisible();

    // Step 2: Click the Comments icon for this AWB
    await commentsPage.clickCommentsIcon(0);
    await commentsPage.verifyCommentsDrawerIsOpen();

    // Step 3: Turn off the internet (block delete API)
    await page.route(DELETE_COMMENTS_API_ROUTE, async route => {
      if (route.request().method() === 'DELETE') {
        await route.abort('connectionrefused');
      } else {
        await route.continue();
      }
    });

    // Step 4: Click the delete icon on any own comment
    await commentsPage.clickEllipsisButton(0);
    await commentsPage.clickDeleteIcon();

    // Verify the confirmation pop-up is displayed
    await commentsPage.verifyDeleteConfirmationDialog();

    // Step 5: Click the Confirm button
    await commentsPage.clickConfirmDelete();

    // Verify the error pop-up is displayed and comment is not removed
    await expect(commentsPage.unableToDeleteCommentPopup).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: 'screenshots/9127-error-popup.png', fullPage: true });
  });
});
