// @ts-check

/** The top bar that every logged-in page shares: cart icon and item count. */
class HeaderComponent {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.lnkCart = page.getByTestId('shopping-cart-link');
    this.lblCartBadge = page.getByTestId('shopping-cart-badge');
  }

  /** Number on the cart badge. SauceDemo hides the badge when the cart is empty. */
  async getCartCount() {
    if (!(await this.lblCartBadge.isVisible())) return 0;
    return Number(await this.lblCartBadge.textContent());
  }

  async openCart() {
    await this.lnkCart.click();
  }
}

module.exports = { HeaderComponent };
