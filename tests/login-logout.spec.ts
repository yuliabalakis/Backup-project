import { test } from "./fixtures/base";
import { URLs } from "./constants/urls";
import { Tokens } from "./constants/tokens";

test.describe('Login page tests', () => {
  test('[8884] Ability an unauthenticated user to be redirected to the Sign In page', async ({ page, signInPage }) => {
    await page.goto(URLs.awbSummaryUrl);
    await signInPage.verifySignInPage();
  });

  test('[8886] Ability an authorized user to be redirected to the Sign In page after the Local Storage is cleaned', async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await awbSummaryPage.actions.clearTokenAndRefresh(Tokens.accessTokenKey);
    await signInPage.verifySignInPage();
  });

  test('[8885] Ability the user to be authorized with valid credentials', async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
  });

  test('[8890] Ability the user to be unauthorized after clicking the Log Out button', async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await signInPage.unauthorizeTheUser();
    await signInPage.verifySignInPage();
  });

  test('[8891] No possibility the user to authorized in the WMS app via the direct link after he logs out', async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await signInPage.unauthorizeTheUser();
    await signInPage.verifySignInPage();
    await page.goto(URLs.awbSummaryUrl);
    await signInPage.verifySignInPage();
  });

  test('[8889] Ability to stay authorized in the WMS by the direct link for authorized users', async ({ page, signInPage, awbSummaryPage, context }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    const newTab = await context.newPage();
    await newTab.goto(URLs.awbSummaryUrl);
    await awbSummaryPage.verifyAWBSummaryPage();
    await newTab.close();
  });

  test('[8887] Ability an authorized user to be redirected to the Sign In page if an access_token is changed to an invalid', async ({ page, signInPage, awbSummaryPage }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    await page.evaluate((key: string) => {
      const token = window.localStorage.getItem(key);
      if (token) {
        window.localStorage.setItem(key, token + '1');
      }
    }, Tokens.accessTokenKey);
    await page.reload();
    await signInPage.verifySignInPage();
  });

  test('[8892] Ability the user to be unauthorized within the first browser tab if he logs out from the another one', async ({ page, signInPage, awbSummaryPage, context }) => {
    await page.goto(URLs.signInUrl);
    await signInPage.verifySignInPage();
    await signInPage.authorizeTheUser();
    await awbSummaryPage.verifyAWBSummaryPage();
    const secondPage = await context.newPage();
    await secondPage.goto(URLs.signInUrl);
    await awbSummaryPage.verifyAWBSummaryPage();
    await secondPage.click('button:has-text("test@test.com")');
    await secondPage.click('text=Log Out');
    await page.reload();
    await signInPage.verifySignInPage();
    await secondPage.close();
  });
});