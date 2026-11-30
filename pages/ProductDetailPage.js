// @ts-check
const { BasePage } = require('./BasePage');
const { parsePrice } = require('../utils/priceUtils');

class ProductDetailPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.path = '/inventory-item.html';

    this.lblProductName = page.getByTestId('inventory-item-name');
    this.lblProductDesc = page.getByTestId('inventory-item-desc');
    this.lblProductPrice = page.getByTestId('inventory-item-price');
    this.btnAddToCart = page.getByTestId('add-to-cart');
    this.btnRemove = page.getByTestId('remove');
    this.btnBackToProducts = page.getByTestId('back-to-products');
  }

  /** @param {'addtocart' | 'remove' | 'back' | string} action */
  async takeAction(action) {
    await this.runAction(
      {
        addtocart: () => this.btnAddToCart.click(),
        remove: () => this.btnRemove.click(),
        back: () => this.btnBackToProducts.click(),
      },
      action,
    );
  }

  async getProductInfo() {
    return {
      name: ((await this.lblProductName.textContent()) ?? '').trim(),
      description: ((await this.lblProductDesc.textContent()) ?? '').trim(),
      price: parsePrice(await this.lblProductPrice.textContent()),
    };
  }
}

module.exports = { ProductDetailPage };
