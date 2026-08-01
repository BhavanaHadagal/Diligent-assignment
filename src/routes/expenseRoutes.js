const express = require('express');
const expenseController = require('../controllers/expenseController');
const validateExpense = require('../middleware/validateExpense');

const router = express.Router();

/**
 * @swagger
 * /api/expenses/summary/category:
 *   get:
 *     summary: Get expense totals grouped by category
 *     tags: [Expenses]
 *     responses:
 *       200:
 *         description: Category-wise expense totals
 */
router.get('/summary/category', expenseController.getCategorySummary);

/**
 * @swagger
 * /api/expenses/summary:
 *   get:
 *     summary: Get expense summary
 *     tags: [Expenses]
 *     responses:
 *       200:
 *         description: Total amount and count of expenses
 */
router.get('/summary', expenseController.getSummary);

/**
 * @swagger
 * /api/expenses:
 *   get:
 *     summary: Get all expenses
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category (case-insensitive)
 *     responses:
 *       200:
 *         description: List of expenses
 *   post:
 *     summary: Create a new expense
 *     tags: [Expenses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, amount, category, date]
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 2
 *                 example: Milk
 *               amount:
 *                 type: number
 *                 minimum: 0.01
 *                 example: 120
 *               category:
 *                 type: string
 *                 example: Food
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2026-08-01"
 *     responses:
 *       201:
 *         description: Expense created
 *       400:
 *         description: Validation error
 */
router.get('/', expenseController.getExpenses);
router.post('/', validateExpense, expenseController.createExpense);

/**
 * @swagger
 * /api/expenses/{id}:
 *   delete:
 *     summary: Delete an expense by ID
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Expense deleted
 *       404:
 *         description: Expense not found
 */
router.delete('/:id', expenseController.deleteExpense);

module.exports = router;
