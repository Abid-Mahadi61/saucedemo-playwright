# Plan: SauceDemo Playwright framework

Written before I started building. The last section lists what changed along the way.

## Why

I wanted a public repo that shows how I structure an automation framework: page objects with a
consistent naming convention, fixtures that keep tests short, and test data outside the code so a
manual tester can add a scenario in Excel without touching JavaScript.

SauceDemo is a good target. It's stable, public, and has real flows (login, products, sorting,
cart, three-step checkout). It also has users that are broken on purpose, which gives genuine
negative cases to work with.

## Scope

In: login with all the built-in users, product list and sorting, product detail, cart, checkout,
side menu (logout and reset app state).

Out for now:
- `visual_user` visual comparison, which needs screenshot baselines
- timing assertions for `performance_glitch_user`, which would be flaky against a public site
- API tests, because SauceDemo has no API

## Tech choices

- Playwright Test in JavaScript (CommonJS). It's what I use day to day, and there's no build step.
- `// @ts-check` and JSDoc in every file, so VS Code still autocompletes and catches typos.
- ExcelJS to read the workbook. Not the `xlsx` package from npm, whose published version is old
  and has open security advisories.
- GitHub Actions to run the suite and publish the HTML report.

## Locator naming

Every locator is a property on the page object, and the prefix says what it is:

| Prefix | Element |
|---|---|
| `btn` | buttons |
| `txt` | text inputs |
| `ddl` | dropdowns |
| `dtp` | date pickers (none on SauceDemo, kept for other projects) |
| `errMsg` | error messages |

Those five don't cover everything, so three more:

| Prefix | Element |
|---|---|
| `lnk` | links |
| `lbl` | read-only text we assert on (titles, totals, badge) |
| `lst` | repeating lists (product cards, cart rows) |

Locator strategy: SauceDemo puts `data-test` on almost everything, so `testIdAttribute` is set to
`data-test` and page objects use `getByTestId()`. Role-based locators where there's no test id.

## Page object pattern

Each page object has:

1. Locators, declared in the constructor and nothing else.
2. `fillUpForm(data)`: takes one data row and fills the fields present in it. An empty cell means
   "leave it blank", which is how required-field errors get tested.
3. `takeAction(action)`: takes the action name from the row (`login`, `continue`, `cancel`,
   `finish`...) and clicks the matching control. Each page keeps an action map, so an unknown
   action fails with a clear message instead of doing nothing.

Plus page-specific helpers in the same style: `addProductsToCart()`, `selectSortOption()`,
`getCartItems()`, `getPriceSummary()` and so on.

`BasePage` holds what every page shares: `open()`, `getPageTitle()`, and the header and side-menu
components.

Page objects don't assert. They act and return values; tests decide what's correct.

## Fixtures

- One fixture per page object
- A setup project logs in once as `standard_user` and saves the session; other specs reuse it
- `testData` to read sheets
- `cartWithItems(names)` for tests that just need something in the cart

## Test data

Excel is the master copy because that's where a manual tester wants to work. JSON is generated
from it and committed, because JSON diffs are readable in a pull request.

Every sheet shares the control columns `testId`, `run`, `tag`, `description`, `action`,
`expectedResult` and `expectedMessage`, plus the fields for that screen.

| Sheet | Fields | Rows |
|---|---|---|
| `login` | username, password | valid user, locked out, wrong password, each field empty, both empty, unknown user, spaces around the username, case sensitivity, trailing space in password, SQL-style input, and the special users |
| `checkoutInfo` | firstName, lastName, postalCode | valid, each field empty, all empty, 100-character names, apostrophes and hyphens, Bengali text, cancel |
| `products` | productName, price | the six products in the catalogue |
| `sorting` | sortOption, sortBy, direction | the four dropdown options |
| `e2eOrders` | username, products, firstName, lastName, postalCode | one item, three items, all six, cancel at overview, the slow user |

Totals are never typed into the sheet. Tests compute subtotal, 8% tax and total from the
`products` sheet, so a price change is a one-cell edit.

## Known defects

`problem_user` is broken on purpose. Those tests assert the correct behaviour and are marked
`test.fail()` with a note, so the report shows them as known defects, and Playwright tells us if
they're ever fixed.

## Build order

1. Project setup: config, `.gitignore`, README skeleton
2. `BasePage`, header and side-menu components
3. `LoginPage`, login sheet, data reader
4. Fixtures and the auth setup
5. Inventory and product detail, products and sorting sheets
6. Cart and checkout, checkoutInfo sheet, price utilities
7. End-to-end sheet and journeys
8. GitHub Actions and report publishing
9. README
10. Link the repo from my portfolio

## Done means

- Every row in every sheet runs as its own test, with its `testId` in the title
- No `waitForTimeout`, no locators in specs, no assertions in page objects
- Green on Chromium, Firefox and WebKit, apart from the tests marked as known defects
- Adding a login case takes one Excel row and nothing else

## What changed while building

- **Excel is read before every run, not on demand.** Playwright generates data-driven tests when it
  loads a spec, so the data has to be readable synchronously. ExcelJS only reads asynchronously, so
  instead of a `DATA_SOURCE=excel` switch, `npm test` regenerates the JSON from the workbook first.
  You still only edit the Excel file.
- **The products sheet only has name and price.** I'd planned a description column, but
  hard-coding long marketing text makes brittle tests. The detail-page test checks that the
  description matches the one on the product list instead.
- **Side menu tests got their own spec** (`menu.spec.js`) instead of being spread across others.
- **Lists in a cell use `;`**, not commas, in case a product name ever contains a comma.
- **Item-order checks compare sorted lists**, so the tests don't depend on what order the cart
  happens to display items in.
