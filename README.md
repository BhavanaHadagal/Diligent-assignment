# Smart Expense Tracker API

A production-quality REST API for managing personal expenses. Built with Node.js and Express, it uses a local JSON file for persistence and follows a layered architecture for clean separation of concerns.

## Quick Start

Requires **Node.js v18 or later**.

From the project root, run these commands in order:

```bash
npm install
```

```bash
npm start
```

The server starts on `http://localhost:3000`. You should see:

```
Smart Expense Tracker API running on port 3000
API docs available at http://localhost:3000/api/docs
```

To run the test suite (in a separate terminal while the server is stopped, or anytime):

```bash
npm test
```

All 20 tests should pass.

For development with auto-restart on file changes:

```bash
npm run dev
```

## Features

- Create, list, and delete expenses
- Filter expenses by category (case-insensitive)
- Expense summary (total amount and count)
- Category-wise expense breakdown
- Request validation with descriptive error messages
- Global error handling with consistent JSON responses
- OpenAPI/Swagger documentation at `/api/docs`
- Comprehensive test suite with Jest and Supertest

## Folder Structure

```
smart-expense-tracker-api/
├── README.md
├── AI_NOTES.md
├── package.json
├── .gitignore
├── src/
│   ├── app.js
│   ├── server.js
│   ├── routes/
│   │   └── expenseRoutes.js
│   ├── controllers/
│   │   └── expenseController.js
│   ├── services/
│   │   └── expenseService.js
│   ├── models/
│   │   └── expenseModel.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validateExpense.js
│   ├── utils/
│   │   ├── fileStorage.js
│   │   └── generateId.js
│   └── data/
│       └── expenses.json
└── tests/
    └── expenses.test.js
```

## Installation

Same as Quick Start — install dependencies with:

```bash
npm install
```

## Run

Start the production server with:

```bash
npm start
```

The server starts on `http://localhost:3000` (override with the `PORT` environment variable).

## Development

```bash
npm run dev
```

Uses nodemon to automatically restart the server on file changes.

## Run Tests

```bash
npm test
```

Tests reset `src/data/expenses.json` before each test case to ensure isolation.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/expenses` | Create a new expense |
| GET | `/api/expenses` | Get all expenses |
| GET | `/api/expenses?category=Food` | Filter by category |
| GET | `/api/expenses/summary` | Get total and count |
| GET | `/api/expenses/summary/category` | Get totals by category |
| DELETE | `/api/expenses/:id` | Delete expense by ID |
| GET | `/api/docs` | Swagger API documentation |

### Create Expense

**Request**

```http
POST /api/expenses
Content-Type: application/json

{
  "title": "Milk",
  "amount": 120,
  "category": "Food",
  "date": "2026-08-01"
}
```

**Response — 201 Created**

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "title": "Milk",
  "amount": 120,
  "category": "Food",
  "date": "2026-08-01"
}
```

### Get All Expenses

**Request**

```http
GET /api/expenses
```

**Response — 200 OK**

```json
[
  {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "title": "Milk",
    "amount": 120,
    "category": "Food",
    "date": "2026-08-01"
  }
]
```

### Filter by Category

**Request**

```http
GET /api/expenses?category=Food
```

Category matching is case-insensitive (`food`, `Food`, and `FOOD` all match).

### Expense Summary

**Request**

```http
GET /api/expenses/summary
```

**Response — 200 OK**

```json
{
  "total": 4500,
  "count": 8
}
```

### Category Summary

**Request**

```http
GET /api/expenses/summary/category
```

**Response — 200 OK**

```json
{
  "Food": 1200,
  "Travel": 800,
  "Shopping": 2500
}
```

### Delete Expense

**Request**

```http
DELETE /api/expenses/:id
```

**Response — 200 OK**

```json
{
  "message": "Expense deleted successfully"
}
```

**Response — 404 Not Found**

```json
{
  "success": false,
  "message": "Expense not found"
}
```

### Validation Error

**Response — 400 Bad Request**

```json
{
  "success": false,
  "message": "title must be at least 2 characters long; amount must be a positive number"
}
```

## Design Decisions

- **Layered architecture** — Routes delegate to controllers, controllers call services, and services interact with storage utilities. Business logic lives in the service layer, keeping routes thin.
- **JSON file storage** — `readExpenses()` and `writeExpenses()` use `fs/promises`. Every write reads the file first to avoid stale overwrites in concurrent scenarios.
- **Route ordering** — Static paths (`/summary`, `/summary/category`) are registered before parameterized routes (`/:id`) to prevent Express from treating `"summary"` as an ID.
- **Custom NotFoundError** — A lightweight error class in the service layer carries a `statusCode`, which the global error handler maps to consistent JSON responses.
- **Strict date validation** — Dates must match `YYYY-MM-DD` and pass calendar validation (e.g., `2026-02-30` is rejected).
- **UUID v4 for IDs** — Collision-resistant identifiers without a central counter.

## Future Improvements

- Add pagination and sorting for `GET /api/expenses`
- Support date range filtering (`?from=2026-01-01&to=2026-12-31`)
- Add `PUT /api/expenses/:id` for updates
- Replace JSON file with SQLite or PostgreSQL for concurrent write safety
- Add request rate limiting and authentication
- Implement file locking or a write queue for multi-process deployments
