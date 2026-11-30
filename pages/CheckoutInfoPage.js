// @ts-check
const { BasePage } = require('./BasePage');
const { PATHS } = require('../utils/constants');

/** Checkout step one: "Your Information". */
class CheckoutInfoPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.path = PATHS.checkoutInfo;

    this.txtFirstName = page.getByTestId('firstName');
    this.txtLastName = page.getByTestId('lastName');
    this.txtPostalCode = page.getByTestId('postalCode');
    this.btnContinue = page.getByTestId('continue');
    this.btnCancel = page.getByTestId('cancel');
    this.errMsgCheckout = page.getByTestId('error');
  }

  /**
   * @param {{ firstName?: string, lastName?: string, postalCode?: string, [column: string]: any }} data
   *   usually a whole row from a data sheet; columns other than the fields are ignored
   */
  async fillUpForm(data) {
    await this.fillField(this.txtFirstName, data.firstName);
    await this.fillField(this.txtLastName, data.lastName);
    await this.fillField(this.txtPostalCode, data.postalCode);
  }

  /** @param {'continue' | 'cancel' | string} action */
  async takeAction(action) {
    await this.runAction(
      {
        continue: () => this.btnContinue.click(),
        cancel: () => this.btnCancel.click(),
      },
      action,
    );
  }

  async getErrorText() {
    return ((await this.errMsgCheckout.textContent()) ?? '').trim();
  }
}

module.exports = { CheckoutInfoPage };
