const { readExpenses, writeExpenses } = require('../utils/fileStorage');
const generateId = require('../utils/generateId');
const { createExpense } = require('../models/expenseModel');

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.statusCode = 404;
  }
}

async function createNewExpense({ title, amount, category, date }) {
  const expenses = await readExpenses();

  const expense = createExpense({
    id: generateId(),
    title: title.trim(),
    amount,
    category: category.trim(),
    date,
  });

  expenses.push(expense);
  await writeExpenses(expenses);

  return expense;
}

async function getAllExpenses(category) {
  const expenses = await readExpenses();

  if (!category) {
    return expenses;
  }

  const normalizedCategory = category.toLowerCase();
  return expenses.filter(
    (expense) => expense.category.toLowerCase() === normalizedCategory
  );
}

async function getSummary() {
  const expenses = await readExpenses();

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return {
    total,
    count: expenses.length,
  };
}

async function getCategorySummary() {
  const expenses = await readExpenses();

  return expenses.reduce((summary, expense) => {
    const { category, amount } = expense;
    summary[category] = (summary[category] || 0) + amount;
    return summary;
  }, {});
}

async function deleteExpenseById(id) {
  const expenses = await readExpenses();
  const index = expenses.findIndex((expense) => expense.id === id);

  if (index === -1) {
    throw new NotFoundError('Expense not found');
  }

  expenses.splice(index, 1);
  await writeExpenses(expenses);

  return { message: 'Expense deleted successfully' };
}

module.exports = {
  createNewExpense,
  getAllExpenses,
  getSummary,
  getCategorySummary,
  deleteExpenseById,
  NotFoundError,
};
