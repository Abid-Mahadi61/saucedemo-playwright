// @ts-check
const { BasePage } = require('./BasePage');
const { PATHS } = require('../utils/constants');
const { parsePrice } = require('../utils/priceUtils');

/** Checkout step two: order overview with totals. */
class CheckoutOverviewPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.path = PATHS.checkoutOverview;

    this.lstOverviewItems = page.getByTestId('inventory-item');
    this.lblItemNames = page.getByTestId('inventory-item-name');
    this.lblSubtotal = page.getByTestId('subtotal-label');
    this.lblTax = page.getByTestId('tax-label');
    this.lblTotal = page.getByTestId('total-label');
    this.btnFinish = page.getByTestId('finish');
    this.btnCancel = page.getByTestId('cancel');
  }

  /** @param {'finish' | 'cancel' | string} action */
  async takeAction(action) {
    await this.runAction(
      {
        finish: () => this.btnFinish.click(),
        cancel: () => this.btnCancel.click(),
      },
      action,
    );
  }

  async getItemNames() {
    return (await this.lblItemNames.allTextContents()).map((n) => n.trim());
  }

  /** Subtotal, tax and total as numbers, read from the labels on the page. */
  async getPriceSummary() {
    return {
      subtotal: parsePrice(await this.lblSubtotal.textContent()),
      tax: parsePrice(await this.lblTax.textContent()),
      total: parsePrice(await this.lblTotal.textContent()),
    };
  }
}

module.exports = { CheckoutOverviewPage };
