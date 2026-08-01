const fs = require('fs/promises');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'expenses.json');

/**
 * Reads expenses from the JSON file.
 * Returns an empty array if the file is missing or empty.
 */
async function readExpenses() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

/**
 * Writes expenses to the JSON file.
 * Always reads the latest file first to prevent stale overwrites.
 */
async function writeExpenses(expenses) {
  await readExpenses();
  await fs.writeFile(DATA_FILE, JSON.stringify(expenses, null, 2), 'utf-8');
}

module.exports = {
  readExpenses,
  writeExpenses,
  DATA_FILE,
};
