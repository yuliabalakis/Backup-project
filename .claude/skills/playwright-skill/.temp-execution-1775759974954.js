const { chromium } = require('playwright');

const TARGET_URL = 'https://logistics-manager.wms-dev.rosaprima.com/';

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 100 });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  try {
    await page.goto(TARGET_URL, { timeout: 60000 });
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.waitForURL('**/awb-summary', { timeout: 60000 });
    await page.locator('.MuiDataGrid-row').first().waitFor({ state: 'visible', timeout: 30000 });
    console.log('AWB Summary loaded');

    // Click first AWB number link to go to AWB Details
    const awbLink = page.locator('.MuiDataGrid-row').first().locator('[role="gridcell"]').first().locator('a');
    const awbHref = await awbLink.getAttribute('href');
    console.log('AWB link href:', awbHref);
    await awbLink.click();

    // Wait for details page
    await page.locator('.MuiDataGrid-row').first().waitFor({ state: 'visible', timeout: 30000 });
    console.log('AWB Details page loaded, URL:', page.url());

    // Screenshot before scrolling
    await page.screenshot({ path: '/tmp/awb-details-before-scroll.png', fullPage: true });

    // Scroll to reveal last columns
    const virtualScroller = page.locator('.MuiDataGrid-virtualScroller');
    await virtualScroller.evaluate(el => el.scrollLeft = el.scrollWidth);
    await page.waitForTimeout(1000);

    // Screenshot after scrolling
    await page.screenshot({ path: '/tmp/awb-details-after-scroll.png', fullPage: true });

    // Check what's in the last cell of first row
    const firstRow = page.locator('.MuiDataGrid-row').first();
    const cells = await firstRow.locator('[role="gridcell"]').all();
    console.log(`First row has ${cells.length} cells`);

    const lastCell = cells[cells.length - 1];
    const lastCellHTML = await lastCell.innerHTML();
    console.log('Last cell HTML:', lastCellHTML);

    // Check for all buttons/links in the first row
    const buttons = await firstRow.locator('button').all();
    console.log(`Buttons in first row: ${buttons.length}`);
    for (let i = 0; i < buttons.length; i++) {
      const ariaLabel = await buttons[i].getAttribute('aria-label');
      const text = await buttons[i].textContent();
      console.log(`  button[${i}]: aria-label="${ariaLabel}", text="${text}"`);
    }

    const links = await firstRow.locator('a').all();
    console.log(`Links in first row: ${links.length}`);
    for (let i = 0; i < links.length; i++) {
      const ariaLabel = await links[i].getAttribute('aria-label');
      const href = await links[i].getAttribute('href');
      console.log(`  link[${i}]: aria-label="${ariaLabel}", href="${href}"`);
    }

    // Check for elements with aria-label containing "Print" or "Preview" or "Label"
    const labelElements = await firstRow.locator('[aria-label*="Label"], [aria-label*="Print"], [aria-label*="Preview"]').all();
    console.log(`Elements with Label/Print/Preview: ${labelElements.length}`);
    for (let i = 0; i < labelElements.length; i++) {
      const tag = await labelElements[i].evaluate(el => el.tagName);
      const ariaLabel = await labelElements[i].getAttribute('aria-label');
      console.log(`  [${i}]: <${tag}> aria-label="${ariaLabel}"`);
    }

    // Now test the "Print Label" button at the top
    const printLabelBtn = page.getByRole('button', { name: 'Print Label' });
    const isDisabled = await printLabelBtn.isDisabled();
    console.log(`Print Label button disabled: ${isDisabled}`);

    // Select first row checkbox
    const checkbox = firstRow.getByRole('checkbox');
    await checkbox.check();
    console.log('Checked first row');

    const isEnabledNow = await printLabelBtn.isEnabled();
    console.log(`Print Label button enabled after selection: ${isEnabledNow}`);

    // Click Print Label button
    await printLabelBtn.click();
    console.log('Clicked Print Label button');

    // Wait and see what happens
    await page.waitForTimeout(5000);
    console.log('Current URL after clicking Print Label:', page.url());

    // Check for any popups/snackbars
    const snackbars = await page.locator('.MuiSnackbar-root, .MuiAlert-root, [role="alert"]').all();
    console.log(`Snackbars/alerts: ${snackbars.length}`);
    for (let i = 0; i < snackbars.length; i++) {
      const text = await snackbars[i].textContent();
      console.log(`  alert[${i}]: "${text}"`);
    }

    // Screenshot after clicking Print Label
    await page.screenshot({ path: '/tmp/awb-details-after-print.png', fullPage: true });

    // Check for label images
    const images = await page.locator('img[alt^="Label"]').all();
    console.log(`Label images: ${images.length}`);

    // Check for new tab/popup
    const pages = browser.contexts()[0].pages();
    console.log(`Open pages: ${pages.length}`);
    for (let i = 0; i < pages.length; i++) {
      console.log(`  page[${i}]: ${pages[i].url()}`);
    }

    // Also check the filter panel
    console.log('\n--- Testing Filter Panel ---');
    // Navigate back to details if needed
    if (!page.url().includes('awb-details') && !page.url().includes('awb/')) {
      await page.goBack();
      await page.locator('.MuiDataGrid-row').first().waitFor({ state: 'visible', timeout: 30000 });
    }

    const filterBtn = page.getByRole('button', { name: 'Filter' });
    if (await filterBtn.isVisible()) {
      await filterBtn.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: '/tmp/awb-details-filter-panel.png', fullPage: true });

      // Check dialog content
      const dialog = page.getByRole('dialog');
      if (await dialog.isVisible()) {
        const dialogButtons = await dialog.getByRole('button').all();
        console.log(`Dialog buttons: ${dialogButtons.length}`);
        for (let i = 0; i < dialogButtons.length; i++) {
          const text = await dialogButtons[i].textContent();
          console.log(`  dialog button[${i}]: "${text}"`);
        }

        // Try clicking Brand button
        const brandBtn = dialog.getByRole('button', { name: 'Brand' });
        if (await brandBtn.isVisible()) {
          await brandBtn.click();
          await page.waitForTimeout(500);
          await page.screenshot({ path: '/tmp/awb-details-filter-brand.png', fullPage: true });

          // Check checkboxes
          const checkboxes = await dialog.getByRole('checkbox').all();
          console.log(`Checkboxes in dialog after Brand: ${checkboxes.length}`);
          for (let i = 0; i < checkboxes.length; i++) {
            const name = await checkboxes[i].getAttribute('name');
            const label = await checkboxes[i].evaluate(el => {
              const label = el.closest('label');
              return label ? label.textContent : 'no label';
            });
            console.log(`  checkbox[${i}]: name="${name}", label="${label}"`);
          }
        }
      }
    }

  } catch (error) {
    console.error('Error:', error.message);
    await page.screenshot({ path: '/tmp/error-screenshot.png', fullPage: true });
  } finally {
    await browser.close();
  }
})();
