// @ts-check
const { BasePage } = require('./BasePage');
const { PATHS } = require('../utils/constants');
const { parsePrice } = require('../utils/priceUtils');
const { exactText } = require('../utils/actionUtils');

class CartPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.path = PATHS.cart;

    this.lstCartItems = page.getByTestId('inventory-item');
    this.btnCheckout = page.getByTestId('checkout');
    this.btnContinueShopping = page.getByTestId('continue-shopping');
  }

  /** @param {string} productName */
  btnRemove(productName) {
    return this.lstCartItems
      .filter({ has: this.page.getByTestId('inventory-item-name').filter({ hasText: exactText(productName) }) })
      .getByRole('button', { name: 'Remove' });
  }

  /**
   * @param {'checkout' | 'continueshopping' | 'remove' | string} action
   * @param {string} [productName]  only for remove
   */
  async takeAction(action, productName = '') {
    await this.runAction(
      {
        checkout: () => this.btnCheckout.click(),
        continueshopping: () => this.btnContinueShopping.click(),
        remove: () => this.btnRemove(productName).click(),
      },
      action,
    );
  }

  /** @param {string[]} productNames */
  async removeProducts(productNames) {
    for (const name of productNames) {
      await this.takeAction('remove', name);
    }
  }

  /** @returns {Promise<{ name: string, price: number, quantity: number }[]>} */
  async getCartItems() {
    const items = [];
    for (const row of await this.lstCartItems.all()) {
      items.push({
        name: ((await row.getByTestId('inventory-item-name').textContent()) ?? '').trim(),
        price: parsePrice(await row.getByTestId('inventory-item-price').textContent()),
        quantity: Number(await row.getByTestId('item-quantity').textContent()),
      });
    }
    return items;
  }
}

module.exports = { CartPage };
