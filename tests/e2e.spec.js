// @ts-check
const { test, expect } = require('../fixtures/baseTest');
const { getTestData, splitList, getCatalogPrices, toTags } = require('../utils/dataReader');
const { calculateOrderSummary } = require('../utils/priceUtils');
const { PAGE_TITLES, PASSWORD, LOGGED_OUT } = require('../utils/constants');

// Full journeys log in as the user named in each row, so start logged out.
test.use({ storageState: LOGGED_OUT });

test.describe('End-to-end orders', () => {
  for (const row of getTestData('e2eOrders')) {
    test(`${row.testId} ${row.description}`, { tag: toTags(row.tag) }, async ({
      loginPage, inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage,
    }) => {
      const products = splitList(row.products);

      await test.step(`Log in as ${row.username}`, async () => {
        await loginPage.loginWith(row.username, PASSWORD);
        await expect(inventoryPage.lblPageTitle).toHaveText(PAGE_TITLES.inventory);
      });

      await test.step(`Add ${products.length} product(s) to the cart`, async () => {
        await inventoryPage.addProductsToCart(products);
        await expect(inventoryPage.header.lblCartBadge).toHaveText(String(products.length));
      });

      await test.step('Check the cart', async () => {
        await inventoryPage.takeAction('openCart');
        const names = (await cartPage.getCartItems()).map((item) => item.name);
        expect(names.sort()).toEqual([...products].sort());
        await cartPage.takeAction('checkout');
      });

      await test.step('Enter customer information', async () => {
        await checkoutInfoPage.fillUpForm(row);
        await checkoutInfoPage.takeAction('continue');
        await expect(checkoutOverviewPage.lblPageTitle).toHaveText(PAGE_TITLES.checkoutOverview);
      });

      await test.step('Check the order totals', async () => {
        const expected = calculateOrderSummary(getCatalogPrices(products));
        expect(await checkoutOverviewPage.getPriceSummary()).toEqual(expected);
      });

      await test.step(`Take action: ${row.action}`, async () => {
        await checkoutOverviewPage.takeAction(row.action);

        if (row.expectedResult === 'success') {
          await expect(checkoutCompletePage.lblCompleteHeader).toHaveText(row.expectedMessage);
          await expect(checkoutCompletePage.header.lblCartBadge).toBeHidden();
        } else {
          await expect(inventoryPage.lblPageTitle).toHaveText(row.expectedMessage);
          await expect(inventoryPage.header.lblCartBadge).toHaveText(String(products.length));
        }
      });
    });
  }
});
