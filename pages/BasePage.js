// @ts-check
const { HeaderComponent } = require('./components/HeaderComponent');
const { SideMenuComponent } = require('./components/SideMenuComponent');
const { runAction } = require('../utils/actionUtils');

/**
 * Locator naming used in every page object:
 *   btn    buttons          txt  text inputs        ddl  dropdowns
 *   dtp    date pickers     errMsg  error messages
 *   lnk    links            lbl  read-only text      lst  repeating lists
 *
 * SauceDemo has no date pickers, but keep the dtp prefix for any project that does.
 *
 * Page objects only find things and do things. Assertions belong in the specs.
 */
class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    /** @type {string} */
    this.path = '/';

    this.lblPageTitle = page.getByTestId('title');
    this.header = new HeaderComponent(page);
    this.sideMenu = new SideMenuComponent(page);
  }

  async open() {
    await this.page.goto(this.path);
  }

  async getPageTitle() {
    return ((await this.lblPageTitle.textContent()) ?? '').trim();
  }

  /**
   * Shared engine behind every page's takeAction().
   * @param {Record<string, () => Promise<unknown>>} actions
   * @param {string} action
   */
  async runAction(actions, action) {
    await runAction(this.constructor.name, actions, action);
  }

  /**
   * Fills a field from a data row.
   * - undefined: the column isn't in this sheet, leave the field alone
   * - '' (empty cell): clear the field, which is how we test "required" errors
   * @param {import('@playwright/test').Locator} locator
   * @param {string | undefined} value
   */
  async fillField(locator, value) {
    if (value === undefined) return;
    await locator.fill(String(value));
  }
}

module.exports = { BasePage };
