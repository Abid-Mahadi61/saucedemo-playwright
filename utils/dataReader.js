// @ts-check
const fs = require('node:fs');
const path = require('node:path');

const JSON_DIR = path.join(__dirname, '..', 'test-data', 'json');

/**
 * One row from a data sheet. Every sheet shares the control columns below;
 * the remaining columns are the fields for that screen (username, firstName, ...).
 * @typedef {{
 *   testId: string,
 *   run: string,
 *   tag: string,
 *   description: string,
 *   action: string,
 *   expectedResult: string,
 *   expectedMessage: string,
 *   [field: string]: string,
 * }} DataRow
 */

/** @type {Map<string, DataRow[]>} */
const cache = new Map();

/**
 * Returns the rows of a sheet that are switched on (run = Y).
 *
 * Tests are generated from these rows when Playwright loads the spec, so this has to be
 * synchronous. That's why tests read the JSON copy: `npm test` regenerates it from the
 * Excel master first (see the "pretest" script), so the Excel file is still the one to edit.
 *
 * @param {string} sheet  sheet name, e.g. 'login'
 * @param {{ tag?: string }} [filter]  only rows carrying this tag, e.g. '@smoke'
 * @returns {DataRow[]}
 */
function getTestData(sheet, filter = {}) {
  if (!cache.has(sheet)) {
    const file = path.join(JSON_DIR, `${sheet}.json`);
    if (!fs.existsSync(file)) {
      throw new Error(`No test data for sheet "${sheet}". Expected ${file}. Run "npm run data:sync".`);
    }
    cache.set(sheet, JSON.parse(fs.readFileSync(file, 'utf8')));
  }
  const rows = /** @type {DataRow[]} */ (cache.get(sheet));
  return rows
    .filter((row) => String(row.run).trim().toUpperCase() === 'Y')
    .filter((row) => !filter.tag || toTags(row.tag).includes(filter.tag));
}

/**
 * Finds one row by its testId, switched on or not. Handy for setup data.
 * @param {string} sheet
 * @param {string} testId
 * @returns {DataRow}
 */
function getRow(sheet, testId) {
  getTestData(sheet); // fills the cache
  const row = /** @type {DataRow[]} */ (cache.get(sheet)).find((r) => r.testId === testId);
  if (!row) throw new Error(`No row "${testId}" in sheet "${sheet}"`);
  return row;
}

/**
 * "@smoke @regression" -> ['@smoke', '@regression'], ready for Playwright's { tag } option.
 * @param {string} tagCell
 * @returns {string[]}
 */
function toTags(tagCell) {
  return String(tagCell || '')
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((t) => (t.startsWith('@') ? t : `@${t}`));
}

/**
 * Cells that hold several values use ";" as the separator, e.g. a list of product names.
 * @param {string} cell
 * @returns {string[]}
 */
function splitList(cell) {
  return String(cell || '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Catalogue prices for the given product names, taken from the "products" sheet.
 * Used to work out what the cart and checkout totals should be.
 * @param {string[]} productNames
 * @returns {number[]}
 */
function getCatalogPrices(productNames) {
  getTestData('products'); // fills the cache
  const catalogue = /** @type {DataRow[]} */ (cache.get('products'));
  return productNames.map((name) => {
    const row = catalogue.find((r) => r.productName === name);
    if (!row) throw new Error(`"${name}" is not in the products sheet`);
    return Number(row.price);
  });
}

module.exports = { getTestData, getRow, toTags, splitList, getCatalogPrices };
