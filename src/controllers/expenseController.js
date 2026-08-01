const expenseService = require('../services/expenseService');

async function createExpense(req, res, next) {
  try {
    const expense = await expenseService.createNewExpense(req.body);
    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
}

async function getExpenses(req, res, next) {
  try {
    const { category } = req.query;
    const expenses = await expenseService.getAllExpenses(category);
    res.status(200).json(expenses);
  } catch (error) {
    next(error);
  }
}

async function getSummary(req, res, next) {
  try {
    const summary = await expenseService.getSummary();
    res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
}

async function getCategorySummary(req, res, next) {
  try {
    const summary = await expenseService.getCategorySummary();
    res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const result = await expenseService.deleteExpenseById(req.params.id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createExpense,
  getExpenses,
  getSummary,
  getCategorySummary,
  deleteExpense,
};
