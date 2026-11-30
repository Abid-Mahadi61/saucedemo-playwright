// @ts-check
const { test, expect } = require('../fixtures/baseTest');
const { getTestData, getRow, getCatalogPrices, toTags } = require('../utils/dataReader');
const { calculateOrderSummary } = require('../utils/priceUtils');
const { PAGE_TITLES, LOGGED_OUT, USERS, PASSWORD } = require('../utils/constants');

const VALID_CUSTOMER = getRow('checkoutInfo', 'CHK_001');

test.describe('Checkout: your information', () => {
  test.beforeEach(async ({ cartWithItems, inventoryPage, cartPage, checkoutInfoPage }) => {
    await cartWithItems(['Sauce Labs Backpack']);
    await inventoryPage.header.openCart();
    await cartPage.takeAction('checkout');
    await expect(checkoutInfoPage.lblPageTitle).toHaveText(PAGE_TITLES.checkoutInfo);
  });

  // One test per row in the "checkoutInfo" sheet.
  for (const row of getTestData('checkoutInfo')) {
    test(`${row.testId} ${row.description}`, { tag: toTags(row.tag) }, async ({ checkoutInfoPage }) => {
      await checkoutInfoPage.fillUpForm(row);
      await checkoutInfoPage.takeAction(row.action);

      if (row.expectedResult === 'error') {
        await expect(checkoutInfoPage.errMsgCheckout).toHaveText(row.expectedMessage);
        await expect(checkoutInfoPage.lblPageTitle).toHaveText(PAGE_TITLES.checkoutInfo);
      } else {
        // success lands on the overview, cancelled goes back to the cart
        await expect(checkoutInfoPage.lblPageTitle).toHaveText(row.expectedMessage);
      }
    });
  }
});

test.describe('Checkout: overview and finish', () => {
  const ITEMS = ['Sauce Labs Backpack', 'Sauce Labs Bolt T-Shirt', 'Sauce Labs Onesie'];

  test.beforeEach(async ({ cartWithItems, inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
    await cartWithItems(ITEMS);
    await inventoryPage.header.openCart();
    await cartPage.takeAction('checkout');
    await checkoutInfoPage.fillUpForm(VALID_CUSTOMER);
    await checkoutInfoPage.takeAction('continue');
    await expect(checkoutOverviewPage.lblPageTitle).toHaveText(PAGE_TITLES.checkoutOverview);
  });

  test('CHK_SUM_001 subtotal, tax and total are correct', { tag: ['@smoke', '@regression'] }, async ({ checkoutOverviewPage }) => {
    expect((await checkoutOverviewPage.getItemNames()).sort()).toEqual([...ITEMS].sort());

    const expected = calculateOrderSummary(getCatalogPrices(ITEMS));
    expect(await checkoutOverviewPage.getPriceSummary()).toEqual(expected);
  });

  test('CHK_FLOW_001 cancel on the overview returns to products and keeps the cart', { tag: ['@regression'] }, async ({ checkoutOverviewPage, inventoryPage }) => {
    await checkoutOverviewPage.takeAction('cancel');

    await expect(inventoryPage.lblPageTitle).toHaveText(PAGE_TITLES.inventory);
    await expect(inventoryPage.header.lblCartBadge).toHaveText(String(ITEMS.length));
  });

  test('CHK_FLOW_002 finish shows the confirmation and empties the cart', { tag: ['@smoke', '@regression'] }, async ({ checkoutOverviewPage, checkoutCompletePage, inventoryPage }) => {
    await checkoutOverviewPage.takeAction('finish');

    await expect(checkoutCompletePage.lblPageTitle).toHaveText(PAGE_TITLES.checkoutComplete);
    await expect(checkoutCompletePage.lblCompleteHeader).toHaveText('Thank you for your order!');
    await expect(checkoutCompletePage.header.lblCartBadge).toBeHidden();

    await checkoutCompletePage.takeAction('backHome');
    await expect(inventoryPage.lblPageTitle).toHaveText(PAGE_TITLES.inventory);
  });
});

test.describe('Known defects: problem_user checkout', () => {
  test.use({ storageState: LOGGED_OUT });

  test('KNOWN_002 problem_user cannot type a last name', { tag: ['@regression', '@known-defect'] }, async ({ loginPage, inventoryPage, cartPage, checkoutInfoPage }) => {
    test.fail(true, 'Known SauceDemo defect: the last name field does not keep input for problem_user');

    await loginPage.loginWith(USERS.problem, PASSWORD);
    await inventoryPage.takeAction('addToCart', 'Sauce Labs Backpack');
    await inventoryPage.takeAction('openCart');
    await cartPage.takeAction('checkout');

    await checkoutInfoPage.fillUpForm(VALID_CUSTOMER);
    await expect(checkoutInfoPage.txtLastName).toHaveValue(VALID_CUSTOMER.lastName);
  });
});
