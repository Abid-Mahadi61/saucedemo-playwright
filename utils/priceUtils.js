// @ts-check

// SauceDemo charges a flat 8% tax on the item total.
const TAX_RATE = 0.08;

/**
 * Pulls the number out of strings like "$29.99" or "Item total: $29.99".
 * @param {string | null | undefined} text
 * @returns {number}
 */
function parsePrice(text) {
  const match = String(text ?? '').match(/(\d+(?:\.\d+)?)/);
  if (!match) throw new Error(`No price found in "${text}"`);
  return Number(match[1]);
}

/**
 * Rounds to cents, avoiding float noise like 0.1 + 0.2.
 * @param {number} value
 */
function roundToCents(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Expected subtotal, tax and total for a list of prices.
 * @param {number[]} prices
 * @returns {{ subtotal: number, tax: number, total: number }}
 */
function calculateOrderSummary(prices) {
  const subtotal = roundToCents(prices.reduce((sum, p) => sum + p, 0));
  const tax = roundToCents(subtotal * TAX_RATE);
  const total = roundToCents(subtotal + tax);
  return { subtotal, tax, total };
}

module.exports = { TAX_RATE, parsePrice, roundToCents, calculateOrderSummary };
