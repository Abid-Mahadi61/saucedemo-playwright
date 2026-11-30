// @ts-check
const { test, expect } = require('../fixtures/baseTest');
const { PAGE_TITLES } = require('../utils/constants');

test.describe('Side menu', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.open();
  });

  test('MENU_001 logout returns to login and the back button does not get you in', { tag: ['@smoke', '@regression'] }, async ({ page, inventoryPage, loginPage }) => {
    await inventoryPage.sideMenu.takeAction('logout');
    await expect(loginPage.txtUsername).toBeVisible();

    await page.goBack();
    await expect(loginPage.txtUsername).toBeVisible();
    await expect(inventoryPage.lstInventoryItems).toHaveCount(0);
  });

  test('MENU_002 reset app state empties the cart', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await inventoryPage.addProductsToCart(['Sauce Labs Backpack', 'Sauce Labs Onesie']);
    await expect(inventoryPage.header.lblCartBadge).toHaveText('2');

    await inventoryPage.sideMenu.takeAction('resetAppState');
    await expect(inventoryPage.header.lblCartBadge).toBeHidden();
  });

  test('MENU_003 About points to the Sauce Labs website', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    expect(await inventoryPage.sideMenu.getAboutLink()).toMatch(/^https:\/\/saucelabs\.com\/?/);
  });

  test('MENU_004 All Items returns to products from the cart', { tag: ['@regression'] }, async ({ inventoryPage, cartPage }) => {
    await inventoryPage.header.openCart();
    await expect(cartPage.lblPageTitle).toHaveText(PAGE_TITLES.cart);

    await cartPage.sideMenu.takeAction('allItems');
    await expect(inventoryPage.lblPageTitle).toHaveText(PAGE_TITLES.inventory);
  });
});
