// @ts-check

/**
 * "Add to cart", "add-to-cart" and "addToCart" all become "addtocart",
 * so whoever fills the sheet doesn't have to remember the exact spelling.
 * @param {string} action
 */
function normaliseAction(action) {
  return String(action || '').toLowerCase().replace(/[\s_-]+/g, '');
}

/**
 * Looks up an action in a page's action map and runs it. Used by every takeAction(),
 * so a misspelt action in the Excel sheet fails loudly instead of silently doing nothing.
 * @param {string} owner  page or component name, for the error message
 * @param {Record<string, () => Promise<unknown>>} actions
 * @param {string} action
 */
async function runAction(owner, actions, action) {
  const handler = actions[normaliseAction(action)];
  if (!handler) {
    throw new Error(`${owner} has no action "${action}". Use one of: ${Object.keys(actions).join(', ')}`);
  }
  await handler();
}

module.exports = { normaliseAction, runAction };

/**
 * Regex that matches the whole text exactly (ignoring surrounding spaces),
 * for filtering locators by a product name without partial matches.
 * @param {string} text
 */
function exactText(text) {
  const escaped = String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^\\s*${escaped}\\s*$`);
}

module.exports.exactText = exactText;
