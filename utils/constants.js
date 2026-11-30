// @ts-check

// SauceDemo publishes these users and the shared password on its own login page,
// so they're fine to keep in the repo. Override with env vars if you point this
// framework at another environment.
const PASSWORD = process.env.SAUCE_PASSWORD || 'secret_sauce';

const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
};

const PATHS = {
  login: '/',
  inventory: '/inventory.html',
  cart: '/cart.html',
  checkoutInfo: '/checkout-step-one.html',
  checkoutOverview: '/checkout-step-two.html',
  checkoutComplete: '/checkout-complete.html',
};

const PAGE_TITLES = {
  inventory: 'Products',
  cart: 'Your Cart',
  checkoutInfo: 'Checkout: Your Information',
  checkoutOverview: 'Checkout: Overview',
  checkoutComplete: 'Checkout: Complete!',
};

const SORT_OPTIONS = {
  nameAsc: 'Name (A to Z)',
  nameDesc: 'Name (Z to A)',
  priceAsc: 'Price (low to high)',
  priceDesc: 'Price (high to low)',
};

// Logged-in session saved by tests/auth.setup.js and reused by most specs.
const STORAGE_STATE = '.auth/standard_user.json';

// Use this with test.use() in specs that must start logged out.
const LOGGED_OUT = { cookies: [], origins: [] };

module.exports = { PASSWORD, USERS, PATHS, PAGE_TITLES, SORT_OPTIONS, STORAGE_STATE, LOGGED_OUT };
