// @ts-check
const { test, expect } = require('../fixtures/baseTest');
const { getCatalogPrices } = require('../utils/dataReader');
const { PAGE_TITLES } = require('../utils/constants');

const ITEMS = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];

test.describe('Cart', () => {
  test.beforeEach(async ({ cartWithItems, inventoryPage }) => {
    await cartWithItems(ITEMS);
    await inventoryPage.header.openCart();
  });

  test('CART_001 shows added items with quantity and price', { tag: ['@smoke', '@regression'] }, async ({ cartPage }) => {
    await expect(cartPage.lblPageTitle).toHaveText(PAGE_TITLES.cart);

    const prices = getCatalogPrices(ITEMS);
    const byName = (/** @type {{ name: string }} */ a, /** @type {{ name: string }} */ b) => a.name.localeCompare(b.name);
    const expected = ITEMS.map((name, i) => ({ name, price: prices[i], quantity: 1 })).sort(byName);
    expect((await cartPage.getCartItems()).sort(byName)).toEqual(expected);
  });

  test('CART_002 removing an item updates the list and the badge', { tag: ['@regression'] }, async ({ cartPage }) => {
    await cartPage.removeProducts([ITEMS[0]]);

    await expect(cartPage.lstCartItems).toHaveCount(1);
    await expect(cartPage.header.lblCartBadge).toHaveText('1');
  });

  test('CART_003 continue shopping keeps the cart', { tag: ['@regression'] }, async ({ cartPage, inventoryPage }) => {
    await cartPage.takeAction('continueShopping');

    await expect(inventoryPage.lblPageTitle).toHaveText(PAGE_TITLES.inventory);
    await expect(inventoryPage.header.lblCartBadge).toHaveText(String(ITEMS.length));
  });

  test('CART_004 cart survives a page reload', { tag: ['@regression'] }, async ({ page, cartPage }) => {
    await page.reload();
    await expect(cartPage.lstCartItems).toHaveCount(ITEMS.length);
  });
});

test.describe('Cart: observed behaviour', () => {
  test('CART_005 checkout is allowed with an empty cart', { tag: ['@regression'] }, async ({ cartPage, checkoutInfoPage }) => {
    test.info().annotations.push({
      type: 'observation',
      description: 'SauceDemo lets you check out with nothing in the cart. Most shops would block this.',
    });

    await cartPage.open();
    await expect(cartPage.lstCartItems).toHaveCount(0);

    await cartPage.takeAction('checkout');
    await expect(checkoutInfoPage.lblPageTitle).toHaveText(PAGE_TITLES.checkoutInfo);
  });
});
