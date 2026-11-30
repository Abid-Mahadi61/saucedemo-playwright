// @ts-check
const fs = require('node:fs');
const path = require('node:path');
const { test: setup, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { USERS, PASSWORD, PAGE_TITLES, STORAGE_STATE } = require('../utils/constants');

// Logs in once and saves the session, so specs that aren't about login
// start on the inventory page instead of typing credentials every time.
setup('log in as standard_user and save the session', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.loginWith(USERS.standard, PASSWORD);
  await expect(loginPage.lblPageTitle).toHaveText(PAGE_TITLES.inventory);

  fs.mkdirSync(path.dirname(STORAGE_STATE), { recursive: true });
  await page.context().storageState({ path: STORAGE_STATE });
});
