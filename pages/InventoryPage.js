// @ts-check
const { BasePage } = require('./BasePage');
const { PATHS } = require('../utils/constants');
const { parsePrice } = require('../utils/priceUtils');
const { exactText } = require('../utils/actionUtils');

class InventoryPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.path = PATHS.inventory;

    this.ddlSortProducts = page.getByTestId('product-sort-container');
    this.lblActiveSort = page.getByTestId('active-option');
    this.lstInventoryItems = page.getByTestId('inventory-item');
    this.lblProductNames = page.getByTestId('inventory-item-name');
    this.lblProductPrices = page.getByTestId('inventory-item-price');
  }

  /**
   * The card for one product. Buttons are found inside it by their visible text,
   * so we don't need to know SauceDemo's slug for each product name.
   * @param {string} productName
   */
  lstItemCard(productName) {
    return this.lstInventoryItems.filter({
      has: this.page.getByTestId('inventory-item-name').filter({ hasText: exactText(productName) }),
    });
  }

  /** @param {string} productName */
  btnAddToCart(productName) {
    return this.lstItemCard(productName).getByRole('button', { name: 'Add to cart' });
  }

  /** @param {string} productName */
  btnRemove(productName) {
    return this.lstItemCard(productName).getByRole('button', { name: 'Remove' });
  }

  /** @param {string} productName */
  lnkProductName(productName) {
    return this.lstItemCard(productName).getByTestId('inventory-item-name');
  }

  /**
   * @param {'addtocart' | 'remove' | 'opendetails' | 'opencart' | string} action
   * @param {string} [productName]  needed for every action except opencart
   */
  async takeAction(action, productName = '') {
    await this.runAction(
      {
        addtocart: () => this.btnAddToCart(productName).click(),
        remove: () => this.btnRemove(productName).click(),
        opendetails: () => this.lnkProductName(productName).click(),
        opencart: () => this.header.openCart(),
      },
      action,
    );
  }

  /** @param {string[]} productNames */
  async addProductsToCart(productNames) {
    for (const name of productNames) {
      await this.takeAction('addtocart', name);
    }
  }

  /** @param {string} optionLabel  e.g. 'Price (low to high)' */
  async selectSortOption(optionLabel) {
    await this.ddlSortProducts.selectOption({ label: optionLabel });
  }

  async getProductNames() {
    return (await this.lblProductNames.allTextContents()).map((n) => n.trim());
  }

  async getProductPrices() {
    return (await this.lblProductPrices.allTextContents()).map(parsePrice);
  }
}

module.exports = { InventoryPage };
