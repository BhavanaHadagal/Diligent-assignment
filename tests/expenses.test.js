const fs = require('fs/promises');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');
const { DATA_FILE } = require('../src/utils/fileStorage');

const EMPTY_EXPENSES = '[]';

async function resetExpensesFile() {
  await fs.writeFile(DATA_FILE, EMPTY_EXPENSES, 'utf-8');
}

async function seedExpenses(expenses) {
  await fs.writeFile(DATA_FILE, JSON.stringify(expenses, null, 2), 'utf-8');
}

const sampleExpense = {
  title: 'Milk',
  amount: 120,
  category: 'Food',
  date: '2026-08-01',
};

describe('Smart Expense Tracker API', () => {
  beforeEach(async () => {
    await resetExpensesFile();
  });

  describe('POST /api/expenses', () => {
    it('should create a new expense', async () => {
      const response = await request(app)
        .post('/api/expenses')
        .send(sampleExpense)
        .expect(201);

      expect(response.body).toMatchObject(sampleExpense);
      expect(response.body.id).toBeDefined();
      expect(typeof response.body.id).toBe('string');
    });

    it('should persist the created expense to the file', async () => {
      await request(app).post('/api/expenses').send(sampleExpense);

      const getResponse = await request(app).get('/api/expenses').expect(200);

      expect(getResponse.body).toHaveLength(1);
      expect(getResponse.body[0]).toMatchObject(sampleExpense);
    });
  });

  describe('Validation', () => {
    it('should reject missing title', async () => {
      const response = await request(app)
        .post('/api/expenses')
        .send({ amount: 100, category: 'Food', date: '2026-08-01' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/title/i);
    });

    it('should reject title shorter than 2 characters', async () => {
      const response = await request(app)
        .post('/api/expenses')
        .send({ title: 'A', amount: 100, category: 'Food', date: '2026-08-01' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/title/i);
    });

    it('should reject non-positive amount', async () => {
      const response = await request(app)
        .post('/api/expenses')
        .send({ title: 'Test', amount: 0, category: 'Food', date: '2026-08-01' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/amount/i);
    });

    it('should reject missing category', async () => {
      const response = await request(app)
        .post('/api/expenses')
        .send({ title: 'Test', amount: 100, date: '2026-08-01' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/category/i);
    });

    it('should reject invalid date format', async () => {
      const response = await request(app)
        .post('/api/expenses')
        .send({ title: 'Test', amount: 100, category: 'Food', date: '01-08-2026' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/date/i);
    });

    it('should reject invalid calendar date', async () => {
      const response = await request(app)
        .post('/api/expenses')
        .send({ title: 'Test', amount: 100, category: 'Food', date: '2026-02-30' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/date/i);
    });

    it('should reject string amount', async () => {
      const response = await request(app)
        .post('/api/expenses')
        .send({ title: 'Test', amount: '100', category: 'Food', date: '2026-08-01' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toMatch(/amount/i);
    });
  });

  describe('GET /api/expenses', () => {
    it('should return all expenses', async () => {
      await request(app).post('/api/expenses').send(sampleExpense);
      await request(app)
        .post('/api/expenses')
        .send({ title: 'Bus', amount: 50, category: 'Travel', date: '2026-08-02' });

      const response = await request(app).get('/api/expenses').expect(200);

      expect(response.body).toHaveLength(2);
    });

    it('should return empty array when no expenses exist', async () => {
      const response = await request(app).get('/api/expenses').expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe('GET /api/expenses?category=', () => {
    beforeEach(async () => {
      await request(app).post('/api/expenses').send(sampleExpense);
      await request(app)
        .post('/api/expenses')
        .send({ title: 'Bus', amount: 50, category: 'Travel', date: '2026-08-02' });
      await request(app)
        .post('/api/expenses')
        .send({ title: 'Bread', amount: 80, category: 'food', date: '2026-08-03' });
    });

    it('should filter expenses by category case-insensitively', async () => {
      const response = await request(app)
        .get('/api/expenses')
        .query({ category: 'Food' })
        .expect(200);

      expect(response.body).toHaveLength(2);
      response.body.forEach((expense) => {
        expect(expense.category.toLowerCase()).toBe('food');
      });
    });

    it('should return empty array when category has no matches', async () => {
      const response = await request(app)
        .get('/api/expenses')
        .query({ category: 'Entertainment' })
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe('GET /api/expenses/summary', () => {
    it('should return total and count', async () => {
      await request(app).post('/api/expenses').send(sampleExpense);
      await request(app)
        .post('/api/expenses')
        .send({ title: 'Bus', amount: 380, category: 'Travel', date: '2026-08-02' });

      const response = await request(app)
        .get('/api/expenses/summary')
        .expect(200);

      expect(response.body).toEqual({ total: 500, count: 2 });
    });

    it('should return zero summary for empty expenses', async () => {
      const response = await request(app)
        .get('/api/expenses/summary')
        .expect(200);

      expect(response.body).toEqual({ total: 0, count: 0 });
    });
  });

  describe('GET /api/expenses/summary/category', () => {
    it('should return totals grouped by category', async () => {
      await request(app).post('/api/expenses').send(sampleExpense);
      await request(app)
        .post('/api/expenses')
        .send({ title: 'Bus', amount: 800, category: 'Travel', date: '2026-08-02' });
      await request(app)
        .post('/api/expenses')
        .send({ title: 'Shoes', amount: 2500, category: 'Shopping', date: '2026-08-03' });
      await request(app)
        .post('/api/expenses')
        .send({ title: 'Bread', amount: 1080, category: 'Food', date: '2026-08-04' });

      const response = await request(app)
        .get('/api/expenses/summary/category')
        .expect(200);

      expect(response.body).toEqual({
        Food: 1200,
        Travel: 800,
        Shopping: 2500,
      });
    });

    it('should return empty object when no expenses exist', async () => {
      const response = await request(app)
        .get('/api/expenses/summary/category')
        .expect(200);

      expect(response.body).toEqual({});
    });
  });

  describe('DELETE /api/expenses/:id', () => {
    it('should delete an expense by id', async () => {
      const createResponse = await request(app)
        .post('/api/expenses')
        .send(sampleExpense);

      const { id } = createResponse.body;

      const deleteResponse = await request(app)
        .delete(`/api/expenses/${id}`)
        .expect(200);

      expect(deleteResponse.body).toEqual({
        message: 'Expense deleted successfully',
      });

      const getResponse = await request(app).get('/api/expenses').expect(200);
      expect(getResponse.body).toHaveLength(0);
    });

    it('should return 404 for invalid id', async () => {
      const response = await request(app)
        .delete('/api/expenses/non-existent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Expense not found');
    });
  });

  describe('Route ordering', () => {
    it('should not treat "summary" as an expense id', async () => {
      await request(app)
        .get('/api/expenses/summary')
        .expect(200)
        .expect({ total: 0, count: 0 });
    });
  });
});

module.exports = { resetExpensesFile, seedExpenses };
