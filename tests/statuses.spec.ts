import { test } from "@playwright/test"

test.skip('Mocking the request to get AWB list', async ({ page }) => {
  await page.route('**/awb/logistics?sortOrder=desc&sortBy=shippingDate*', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 400,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://logistics-manager.wms-dev.rosaprima.com/");
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  // await page.getByRole('textbox', { name: 'Search by AWB Number' }).click();
  // await page.getByRole('textbox', { name: 'Search by AWB Number' }).fill('MAWB');
  await page.pause()
});

test.skip('Mocking the request to update the Arrival Date', async ({ page }) => {
  await page.route('**/awb/logistics/arrival-date', async route => {
    if (route.request().method() === 'PATCH') {
      await route.fulfill({
        status: 403,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://logistics-manager.wms-stg.rosaprima.com/");
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('gridcell', { name: '/25/2026' }).first().click();
  await page.getByRole('gridcell', { name: '26', exact: true }).click();
  await page.getByRole('gridcell', { name: '/25/2026' }).first().click();
  await page.pause()
});

test.skip('Mocking the request to apply AWB Summary filters', async ({ page }) => {
  await page.route('**/awb/logistics?airlineCode*', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://logistics-manager.wms-stg.rosaprima.com/");
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Filter' }).click();
  await page.getByRole('button', { name: 'Airline' }).click();
  await page.getByRole('checkbox', { name: 'LAN' }).check();
  await page.getByRole('button', { name: 'Apply Filters' }).click();
  await page.pause()
});

test.skip('Mocking the request to preview labels', async ({ page }) => {
  await page.route('**/awb/labels/preview?**', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 400,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://logistics-manager.wms-stg.rosaprima.com/");
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('link', { name: 'Print Label' }).nth(0).click();
  await page.pause()
});

test.skip('Mocking the request to generate Rack labels', async ({ page }) => {
  await page.route('**/warehouse/rack-position/label?rackPositionIds**', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 404,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://logistics-manager.wms-stg.rosaprima.com/");
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  await page.pause()
});

test.skip('Mocking the request to preview labels on the AWB Details', async ({ page }) => {
  await page.route('**/awb/labels/preview/so?page**', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 503,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://logistics-manager.wms-stg.rosaprima.com/");
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.pause()
});

test.skip('Mocking the request to apply AWB Details filters', async ({ page }) => {
  await page.route('**/awb/details?*', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://logistics-manager.wms-stg.rosaprima.com/");
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Filter' }).click();
  await page.getByRole('button', { name: 'Airline' }).click();
  await page.getByRole('checkbox', { name: 'LAN' }).check();
  await page.getByRole('button', { name: 'Apply Filters' }).click();
  await page.pause()
});

test.skip('Mocking the request to create a comment', async ({ page }) => {
  await page.route('**/awb/comment', async route => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 401,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://logistics-manager.wms-stg.rosaprima.com/");
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.pause()
});

test.skip('Mocking the request to delete a comment', async ({ page }) => {
  await page.route('**/awb/comment/*', async route => {
    if (route.request().method() === 'DELETE') {
      await route.fulfill({
        status: 400,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://logistics-manager.wms-stg.rosaprima.com/");
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.pause()
});

test.skip('Mocking the request to scan Rack/Box Barcodes', async ({ page }) => {
  await page.route('**/scan/box', async route => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 503,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://warehouse.wms-dev.rosaprima.com/");
  await page.pause()
});

test.skip('Send 80 unique POST requests with numeric pattern IDs', async ({ request }) => {
  const baseUrl = 'https://api.wms-stg.rosaprima.com';

  // Функция для генерации 6-значного числового ID
  const generateNumericId = (): string => {
    return (900000 + Math.floor(Math.random() * 99999)).toString();
  };

  // Generate and send 80 unique requests
  for (let i = 1; i <= 50; i++) {
    const masterAwbNumber = `MAWB${generateNumericId()}`;
    const hawbNumber = `HAWB${generateNumericId()}`;
    const barCode = `BOX${generateNumericId()}`;
    const soNumber = `SO${generateNumericId()}`;

    const requestBody = {
      masterAwbNumber,
      description: "Master AWB Description",
      shippingDate: "2026-10-05",
      arrivalDate: "2026-11-05",
      status: "CREATED",
      cargoAgency: {
        name: "Cargo Agency",
        airlineCode: "CA"
      },
      origin: {
        name: "New York",
        code: "NY"
      },
      destination: {
        name: "Miami",
        code: "MIA"
      },
      fbe: 123,
      houseAwbs: [
        {
          hawbNumber,
          issuedBy: "John Doe",
          hawbDescription: "This is a house AWB.",
          boxes: [
            {
              barCode,
              boxType: "Type С",
              snapshotTime: "2024-01-01T00:00:00Z",
              productName: "Rosaprima",
              productId: "PRODUCT123456",
              status: {
                name: "Farm_Shipped",
                code: "FS",
                description: "Box is received"
              },
              supplier: "Supplier129",
              brand: "Rosaprima",
              weight: 10,
              oldestBunchDate: "2026-01-15",
              boxAllocation: {
                soNumber,
                account: "Account007",
                truckDate: "2026-04-01",
                via: "Air",
                salesOrderDetail: "9be26284-0ac8-46aa-8bdf-dd75398258a6"
              },
              fbe: 100
            }
          ]
        }
      ]
    };

    const response = await request.post(`${baseUrl}/integration/master-awb`, {
      data: requestBody,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': '89f0f346-2e97-4952-a46e-9392ed64332f'
      }
    });
    // console.log(`Status: ${response.status()}`);
    // Логируем первые 3 для примера
    if (i <= 3) {
      console.log(`✅ ${i}: MAWB${masterAwbNumber.slice(4)} | HAWB${hawbNumber.slice(4)} | BOX${barCode.slice(3)}`);
    }

    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log('🎉 80 запросов с числовыми ID отправлены!');

});

test.skip('Mocking the request to print labels', async ({ page }) => {
  await page.route('**/print', async route => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal Server Error' }),
        headers: { 'content-type': 'application/json' },
      });
    } else {
      await route.continue();
    }
  });
  await page.goto("https://logistics-manager.wms-dev.rosaprima.com/");
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).click();
  await page.getByRole('textbox', { name: 'Email address' }).fill('test@test.com');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Asik35@35piu');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.pause()
});