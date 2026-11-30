# SauceDemo Playwright Framework

UI test automation for [SauceDemo](https://www.saucedemo.com) built with Playwright and JavaScript.
It's a small framework, but it's structured the way I'd structure one at work:

- **Page objects** with a strict locator naming convention
- **Fixtures** so tests get page objects and a logged-in session for free
- **Data-driven tests** from an Excel workbook, so a new scenario is a new row, not new code
- **Known defects** tracked as tests instead of being hidden

58 tests per browser on Chromium, Firefox and WebKit, plus a 12-test smoke pack on mobile Chrome.

**Latest test report:** https://abid-mahadi61.github.io/saucedemo-playwright/

## What's covered

| Area | Spec | Tests | Data sheet |
|---|---|---|---|
| Login, all built-in users, validation messages, direct-URL guard | `login.spec.js` | 17 | `login` |
| Product list, prices, sorting, add/remove, product detail | `inventory.spec.js` | 14 | `products`, `sorting` |
| Cart contents, remove, continue shopping, reload | `cart.spec.js` | 5 | |
| Checkout form validation, totals and tax, cancel, finish | `checkout.spec.js` | 13 | `checkoutInfo` |
| Side menu: logout, reset app state, About, All Items | `menu.spec.js` | 4 | |
| Full purchases for different users and basket sizes | `e2e.spec.js` | 5 | `e2eOrders` |

## Running it

You need Node.js 20 or newer.

```bash
npm install
npx playwright install

npm test                  # everything, all browsers
npm run test:smoke        # @smoke only
npm run test:regression   # @regression only
npm run test:chromium     # one browser, quicker
npm run test:headed       # watch it run
npm run test:ui           # Playwright UI mode
npm run report            # open the last HTML report
```

`npm test` regenerates the JSON test data from the Excel file before it runs, so edits to the
workbook are always picked up.

## Project layout

```
pages/
  BasePage.js                shared helpers, header and side menu
  LoginPage.js  InventoryPage.js  ProductDetailPage.js  CartPage.js
  CheckoutInfoPage.js  CheckoutOverviewPage.js  CheckoutCompletePage.js
  components/                HeaderComponent (cart icon), SideMenuComponent (burger menu)
fixtures/baseTest.js         page objects, test data and cart setup as fixtures
utils/                       data reader, price maths, action helpers, constants
test-data/
  saucedemo-data.xlsx        master test data, edit this one
  json/                      generated from the workbook, committed for easy review
scripts/excel-to-json.js     the Excel to JSON sync
tests/                       auth.setup.js + one spec per area
docs/PLAN.md                 the plan I wrote before building this
```

## Page objects

### Locator naming

Every locator lives in a page object's constructor and its name starts with what the element is:

| Prefix | Element | Examples |
|---|---|---|
| `btn` | buttons | `btnLogin`, `btnCheckout`, `btnAddToCart(name)` |
| `txt` | text inputs | `txtUsername`, `txtFirstName` |
| `ddl` | dropdowns | `ddlSortProducts` |
| `dtp` | date pickers | not used on SauceDemo, kept for other projects |
| `errMsg` | error messages | `errMsgLogin`, `errMsgCheckout` |
| `lnk` | links | `lnkCart`, `lnkLogout` |
| `lbl` | read-only text | `lblPageTitle`, `lblCartBadge`, `lblTotal` |
| `lst` | repeating lists | `lstInventoryItems`, `lstCartItems` |

Most locators use SauceDemo's `data-test` attributes through `getByTestId()`. The side menu
uses role and name (`getByRole('link', { name: 'Logout' })`), which is how a user finds it too.

### fillUpForm() and takeAction()

Pages with a form have `fillUpForm(data)`. It takes a whole row from the data sheet, fills the
fields that row has, and ignores the other columns. An empty cell means "leave it blank", which
is how the required-field tests work.

Every page has `takeAction(action)`. The action name comes from the sheet's `action` column,
so the same test body can log in, continue, cancel or finish depending on the row:

```js
await checkoutInfoPage.fillUpForm(row);       // firstName, lastName, postalCode
await checkoutInfoPage.takeAction(row.action); // 'continue' or 'cancel'
```

Action names are forgiving about spelling style: `addToCart`, `add to cart` and `add-to-cart` all
work. An action a page doesn't know fails straight away and lists the valid ones, so a typo in
the sheet can't make a test silently do nothing.

Page objects never assert. They find things, do things and return values; the specs decide
whether the result is right.

## Fixtures

Specs import `test` from `fixtures/baseTest.js` instead of `@playwright/test`:

```js
test('CART_003 continue shopping keeps the cart', async ({ cartPage, inventoryPage }) => { ... });
```

- **Page objects**: `loginPage`, `inventoryPage`, `productDetailPage`, `cartPage`,
  `checkoutInfoPage`, `checkoutOverviewPage`, `checkoutCompletePage`
- **Logged-in session**: `tests/auth.setup.js` logs in once and saves the session. Specs that
  aren't about login start on the inventory page already logged in.
- **`cartWithItems(names)`**: puts products in the cart for tests that only care about what
  happens next
- **`testData`**: `testData.get('login')` returns the rows for a sheet

## Test data

`test-data/saucedemo-data.xlsx` has one sheet per screen or flow, plus a README sheet that explains
the columns. Each row becomes one test.

| Column | Meaning |
|---|---|
| `testId` | shown in the test title, e.g. `LOGIN_003` |
| `run` | `Y` / `N` to switch a row on or off without deleting it |
| `tag` | `@smoke`, `@regression`, `@negative` |
| `description` | the scenario in plain words |
| *fields* | the inputs for that screen (`username`, `password`, `firstName`, `products`, ...) |
| `action` | what `takeAction()` does after `fillUpForm()` |
| `expectedResult` | `success`, `error`, `cancelled`, `sorted` or `listed` |
| `expectedMessage` | exact error text, or the page title we should land on |

Cells with several values use `;` between them, e.g. a list of products.

Order totals aren't typed into the sheet. The tests work out subtotal, 8% tax and total from the
prices in the `products` sheet, so a price change is a one-cell edit.

**To add a scenario:** add a row in Excel, set `run` to `Y`, save, and run `npm test`.

## Known defects

SauceDemo has users that are broken on purpose. These tests expect the correct behaviour and are
marked with `test.fail()`, so the report shows them as known defects instead of hiding them. If a
bug ever gets fixed, Playwright reports the test as "unexpectedly passed" and we'll know.

| Test | User | What's wrong |
|---|---|---|
| `KNOWN_001` | `problem_user` | Sorting the product list does nothing |
| `KNOWN_002` | `problem_user` | The last name field at checkout won't keep what you type |

Observed and worth raising, but not marked as a failure:

| Test | Behaviour |
|---|---|
| `CART_005` | You can check out with an empty cart |

## CI

`.github/workflows/playwright.yml` runs the full suite on every push and pull request, keeps the
HTML report as a build artifact, and publishes it to GitHub Pages from the default branch.
To turn that on: **Settings → Pages → Source → GitHub Actions**.

## Author

**Mohaimen Abid Mahadi**, Senior Software Engineer, QA
[Portfolio](https://abid-mahadi61.github.io/Portfolio/)
