// @ts-check
const { test, expect } = require('../fixtures/baseTest');
const { getTestData, toTags } = require('../utils/dataReader');
const { PAGE_TITLES, LOGGED_OUT, USERS, PASSWORD, SORT_OPTIONS } = require('../utils/constants');

const products = getTestData('products');

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.open();
    await expect(inventoryPage.lblPageTitle).toHaveText(PAGE_TITLES.inventory);
  });

  test('INV_001 shows every product in the catalogue', { tag: ['@smoke', '@regression'] }, async ({ inventoryPage }) => {
    await expect(inventoryPage.lstInventoryItems).toHaveCount(products.length);
  });

  // One test per row in the "products" sheet: right name, right price.
  for (const row of products) {
    test(`${row.testId} ${row.description}`, { tag: toTags(row.tag) }, async ({ inventoryPage }) => {
      const card = inventoryPage.lstItemCard(row.productName);
      await expect(card).toHaveCount(1);
      await expect(card.getByTestId('inventory-item-price')).toHaveText(`$${row.price}`);
    });
  }

  // One test per row in the "sorting" sheet.
  for (const row of getTestData('sorting')) {
    test(`${row.testId} sort: ${row.description}`, { tag: toTags(row.tag) }, async ({ inventoryPage }) => {
      await inventoryPage.selectSortOption(row.sortOption);
      await expect(inventoryPage.lblActiveSort).toHaveText(row.sortOption);

      if (row.sortBy === 'name') {
        const names = await inventoryPage.getProductNames();
        const expected = [...names].sort((a, b) => a.localeCompare(b));
        if (row.direction === 'desc') expected.reverse();
        expect(names).toEqual(expected);
      } else {
        const prices = await inventoryPage.getProductPrices();
        const expected = [...prices].sort((a, b) => (row.direction === 'desc' ? b - a : a - b));
        expect(prices).toEqual(expected);
      }
    });
  }

  test('INV_010 add and remove updates the button and the cart badge', { tag: ['@smoke', '@regression'] }, async ({ inventoryPage }) => {
    const [first, second] = products;

    await inventoryPage.takeAction('addToCart', first.productName);
    await expect(inventoryPage.btnRemove(first.productName)).toBeVisible();
    await expect(inventoryPage.header.lblCartBadge).toHaveText('1');

    await inventoryPage.takeAction('addToCart', second.productName);
    await expect(inventoryPage.header.lblCartBadge).toHaveText('2');

    await inventoryPage.takeAction('remove', first.productName);
    await expect(inventoryPage.btnAddToCart(first.productName)).toBeVisible();
    await expect(inventoryPage.header.lblCartBadge).toHaveText('1');
  });

  test('INV_011 product detail page matches the product list', { tag: ['@regression'] }, async ({ inventoryPage, productDetailPage }) => {
    const product = products[0];
    const listDescription = await inventoryPage
      .lstItemCard(product.productName)
      .getByTestId('inventory-item-desc')
      .textContent();

    await inventoryPage.takeAction('openDetails', product.productName);
    const info = await productDetailPage.getProductInfo();

    expect(info.name).toBe(product.productName);
    expect(info.price).toBe(Number(product.price));
    expect(info.description).toBe((listDescription ?? '').trim());

    await productDetailPage.takeAction('back');
    await expect(inventoryPage.lblPageTitle).toHaveText(PAGE_TITLES.inventory);
  });

  test('INV_012 add to cart from the product detail page', { tag: ['@regression'] }, async ({ inventoryPage, productDetailPage }) => {
    const product = products[1];
    await inventoryPage.takeAction('openDetails', product.productName);

    await productDetailPage.takeAction('addToCart');
    await expect(productDetailPage.btnRemove).toBeVisible();
    await expect(productDetailPage.header.lblCartBadge).toHaveText('1');

    await productDetailPage.takeAction('remove');
    await expect(productDetailPage.btnAddToCart).toBeVisible();
    await expect(productDetailPage.header.lblCartBadge).toBeHidden();
  });
});

// SauceDemo's problem_user is broken on purpose. These tests expect the correct
// behaviour and are marked test.fail(), so the report lists them as known defects.
// If Sauce Labs ever fixes the bug, Playwright flags the test as "unexpectedly passed".
test.describe('Known defects: problem_user', () => {
  test.use({ storageState: LOGGED_OUT });

  test('KNOWN_001 sorting does not change the product order for problem_user', { tag: ['@regression', '@known-defect'] }, async ({ loginPage, inventoryPage }) => {
    test.fail(true, 'Known SauceDemo defect: sorting is ignored for problem_user');

    await loginPage.loginWith(USERS.problem, PASSWORD);
    await inventoryPage.selectSortOption(SORT_OPTIONS.nameDesc);

    const names = await inventoryPage.getProductNames();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });
});
