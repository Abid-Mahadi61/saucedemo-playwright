// @ts-check
const { BasePage } = require('./BasePage');
const { PATHS } = require('../utils/constants');

class LoginPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.path = PATHS.login;

    this.txtUsername = page.getByTestId('username');
    this.txtPassword = page.getByTestId('password');
    this.btnLogin = page.getByTestId('login-button');
    this.errMsgLogin = page.getByTestId('error');
    this.btnCloseError = page.getByTestId('error-button');
  }

  /**
   * @param {{ username?: string, password?: string, [column: string]: any }} data
   *   usually a whole row from the login sheet; columns other than the fields are ignored
   */
  async fillUpForm(data) {
    await this.fillField(this.txtUsername, data.username);
    await this.fillField(this.txtPassword, data.password);
  }

  /** @param {'login' | 'closeerror' | string} action */
  async takeAction(action) {
    await this.runAction(
      {
        login: () => this.btnLogin.click(),
        closeerror: () => this.btnCloseError.click(),
      },
      action,
    );
  }

  async getErrorText() {
    return ((await this.errMsgLogin.textContent()) ?? '').trim();
  }

  /**
   * Shortcut for tests where login is a precondition, not the thing under test.
   * @param {string} username
   * @param {string} password
   */
  async loginWith(username, password) {
    await this.open();
    await this.fillUpForm({ username, password });
    await this.takeAction('login');
  }
}

module.exports = { LoginPage };
