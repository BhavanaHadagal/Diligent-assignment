/**
 * Expense shape used across the application.
 * @typedef {Object} Expense
 * @property {string} id
 * @property {string} title
 * @property {number} amount
 * @property {string} category
 * @property {string} date - ISO date string (YYYY-MM-DD)
 */

/**
 * Creates a new expense object with the given fields.
 */
function createExpense({ id, title, amount, category, date }) {
  return { id, title, amount, category, date };
}

module.exports = {
  createExpense,
};
