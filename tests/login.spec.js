// @ts-check
const { test, expect } = require('../fixtures/baseTest');
const { getTestData, toTags } = require('../utils/dataReader');
const { PATHS, LOGGED_OUT } = require('../utils/constants');

// Login tests need a fresh, logged-out browser.
test.use({ storageState: LOGGED_OUT });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  // One test per row in the "login" sheet.
  for (const row of getTestData('login')) {
    test(`${row.testId} ${row.description}`, { tag: toTags(row.tag) }, async ({ page, loginPage }) => {
      await loginPage.fillUpForm(row);
      await loginPage.takeAction(row.action);

      if (row.expectedResult === 'success') {
        await expect(page).toHaveURL(/\/inventory\.html$/);
        await expect(loginPage.lblPageTitle).toHaveText(row.expectedMessage);
      } else {
        await expect(loginPage.errMsgLogin).toHaveText(row.expectedMessage);
        await expect(page).not.toHaveURL(/\/inventory\.html$/);
      }
    });
  }

  test('LOGIN_UI_001 error message can be closed', { tag: ['@regression'] }, async ({ loginPage }) => {
    await loginPage.fillUpForm({ username: '', password: '' });
    await loginPage.takeAction('login');
    await expect(loginPage.errMsgLogin).toBeVisible();

    await loginPage.takeAction('closeError');
    await expect(loginPage.errMsgLogin).toBeHidden();
  });

  test('LOGIN_UI_002 inventory page cannot be opened without logging in', { tag: ['@smoke', '@negative'] }, async ({ page, loginPage }) => {
    await page.goto(PATHS.inventory);

    await expect(loginPage.txtUsername).toBeVisible();
    await expect(loginPage.errMsgLogin).toHaveText(
      `Epic sadface: You can only access '${PATHS.inventory}' when you are logged in.`,
    );
  });
});
