// @ts-check
const { runAction } = require('../../utils/actionUtils');

/**
 * The burger menu. Its links are hidden until the menu opens, so every action
 * opens it first. Located by role and name because these are plain links
 * and that's how a user finds them too.
 */
class SideMenuComponent {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.btnOpenMenu = page.getByRole('button', { name: 'Open Menu' });
    this.btnCloseMenu = page.getByRole('button', { name: 'Close Menu' });
    this.lnkAllItems = page.getByRole('link', { name: 'All Items' });
    this.lnkAbout = page.getByRole('link', { name: 'About' });
    this.lnkLogout = page.getByRole('link', { name: 'Logout' });
    this.lnkResetAppState = page.getByRole('link', { name: 'Reset App State' });
  }

  async openMenu() {
    if (!(await this.lnkLogout.isVisible())) {
      await this.btnOpenMenu.click();
      await this.lnkLogout.waitFor({ state: 'visible' });
    }
  }

  /** @param {'allitems' | 'logout' | 'resetappstate' | 'close' | string} action */
  async takeAction(action) {
    /** @type {Record<string, () => Promise<unknown>>} */
    const actions = {
      allitems: () => this.lnkAllItems.click(),
      logout: () => this.lnkLogout.click(),
      resetappstate: () => this.lnkResetAppState.click(),
      close: () => this.btnCloseMenu.click(),
    };
    await this.openMenu();
    await runAction('SideMenu', actions, action);
  }

  /** The About link goes to saucelabs.com, so tests check where it points instead of leaving the site. */
  async getAboutLink() {
    await this.openMenu();
    return this.lnkAbout.getAttribute('href');
  }
}

module.exports = { SideMenuComponent };
