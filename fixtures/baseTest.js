// @ts-check
const base = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { ProductDetailPage } = require('../pages/ProductDetailPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutInfoPage } = require('../pages/CheckoutInfoPage');
const { CheckoutOverviewPage } = require('../pages/CheckoutOverviewPage');
const { CheckoutCompletePage } = require('../pages/CheckoutCompletePage');
const { getTestData } = require('../utils/dataReader');

/**
 * @typedef {{
 *   loginPage: LoginPage,
 *   inventoryPage: InventoryPage,
 *   productDetailPage: ProductDetailPage,
 *   cartPage: CartPage,
 *   checkoutInfoPage: CheckoutInfoPage,
 *   checkoutOverviewPage: CheckoutOverviewPage,
 *   checkoutCompletePage: CheckoutCompletePage,
 *   testData: { get: typeof getTestData },
 *   cartWithItems: (productNames: string[]) => Promise<void>,
 * }} Fixtures
 */

/** @typedef {import('@playwright/test').PlaywrightTestArgs & import('@playwright/test').PlaywrightTestOptions} TestArgs */
/** @typedef {import('@playwright/test').PlaywrightWorkerArgs & import('@playwright/test').PlaywrightWorkerOptions} WorkerArgs */

// Every spec imports `test` from here instead of '@playwright/test',
// so page objects arrive ready to use and tests stay short.
const test = base.test.extend(
  /** @type {import('@playwright/test').Fixtures<Fixtures, {}, TestArgs, WorkerArgs>} */ ({
    loginPage: async ({ page }, use) => use(new LoginPage(page)),
    inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
    productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
    cartPage: async ({ page }, use) => use(new CartPage(page)),
    checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
    checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
    checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

    testData: async ({}, use) => use({ get: getTestData }),

    // For cart and checkout tests that don't care how the items got into the cart.
    // Adds the products through the UI and leaves the browser on the inventory page.
    cartWithItems: async ({ inventoryPage }, use) => {
      await use(async (productNames) => {
        await inventoryPage.open();
        await inventoryPage.addProductsToCart(productNames);
      });
    },
  }),
);

module.exports = { test, expect: base.expect };
