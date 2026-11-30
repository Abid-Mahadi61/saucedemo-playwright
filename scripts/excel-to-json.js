// @ts-check
/**
 * Regenerates test-data/json/<sheet>.json from test-data/saucedemo-data.xlsx.
 *
 * The Excel file is the master copy, so that's the one to edit. This runs
 * automatically before `npm test`, or on its own with `npm run data:sync`.
 * The JSON is committed too, because it's much easier to review in a pull request.
 */
const ExcelJS = require('exceljs');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const WORKBOOK = path.join(ROOT, 'test-data', 'saucedemo-data.xlsx');
const OUT_DIR = path.join(ROOT, 'test-data', 'json');
const SKIP_SHEETS = new Set(['README']);

/**
 * ExcelJS returns rich text, hyperlinks, formulas and numbers as different shapes.
 * Everything in our sheets is text, so flatten whatever we get into a string.
 * @param {any} value
 * @returns {string}
 */
function cellToString(value) {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'object') {
    if (Array.isArray(value.richText)) return value.richText.map((/** @type {any} */ part) => part.text).join('');
    if ('result' in value) return cellToString(value.result);
    if ('text' in value) return String(value.text);
    return '';
  }
  return String(value);
}

async function main() {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(WORKBOOK);
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const sheet of workbook.worksheets) {
    if (SKIP_SHEETS.has(sheet.name)) continue;

    /** @type {string[]} */
    const headers = [];
    sheet.getRow(1).eachCell({ includeEmpty: false }, (cell, col) => {
      headers[col] = cellToString(cell.value).trim();
    });

    /** @type {Record<string, string>[]} */
    const rows = [];
    for (let r = 2; r <= sheet.rowCount; r++) {
      const excelRow = sheet.getRow(r);
      /** @type {Record<string, string>} */
      const row = {};
      headers.forEach((header, col) => {
        if (header) row[header] = cellToString(excelRow.getCell(col).value);
      });
      // Skip rows with no testId; they're usually blank lines at the bottom of the sheet.
      if (row.testId && row.testId.trim()) rows.push(row);
    }

    const outFile = path.join(OUT_DIR, `${sheet.name}.json`);
    fs.writeFileSync(outFile, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
    console.log(`  ${sheet.name.padEnd(14)} ${rows.length} rows -> ${path.relative(ROOT, outFile)}`);
  }
}

main().catch((err) => {
  console.error(`Could not sync test data: ${err.message}`);
  process.exit(1);
});
