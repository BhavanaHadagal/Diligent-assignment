const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidISODate(dateString) {
  if (!ISO_DATE_REGEX.test(dateString)) {
    return false;
  }

  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function validateExpense(req, res, next) {
  const { title, amount, category, date } = req.body;
  const errors = [];

  if (title === undefined || title === null || title === '') {
    errors.push('title is required');
  } else if (typeof title !== 'string') {
    errors.push('title must be a string');
  } else if (title.trim().length < 2) {
    errors.push('title must be at least 2 characters long');
  }

  if (amount === undefined || amount === null || amount === '') {
    errors.push('amount is required');
  } else if (typeof amount !== 'number' || Number.isNaN(amount)) {
    errors.push('amount must be a positive number');
  } else if (amount <= 0) {
    errors.push('amount must be a positive number');
  }

  if (category === undefined || category === null || category === '') {
    errors.push('category is required');
  } else if (typeof category !== 'string') {
    errors.push('category must be a string');
  }

  if (date === undefined || date === null || date === '') {
    errors.push('date is required');
  } else if (typeof date !== 'string' || !isValidISODate(date)) {
    errors.push('date must be a valid ISO date (YYYY-MM-DD)');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join('; '),
    });
  }

  next();
}

module.exports = validateExpense;
