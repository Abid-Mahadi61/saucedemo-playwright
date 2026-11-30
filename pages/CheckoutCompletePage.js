// @ts-check
const { BasePage } = require('./BasePage');
const { PATHS } = require('../utils/constants');

class CheckoutCompletePage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.path = PATHS.checkoutComplete;

    this.lblCompleteHeader = page.getByTestId('complete-header');
    this.lblCompleteText = page.getByTestId('complete-text');
    this.btnBackHome = page.getByTestId('back-to-products');
  }

  /** @param {'backhome' | string} action */
  async takeAction(action) {
    await this.runAction({ backhome: () => this.btnBackHome.click() }, action);
  }
}

module.exports = { CheckoutCompletePage };
