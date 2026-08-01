const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Smart Expense Tracker API running on port ${PORT}`);
  console.log(`API docs available at http://localhost:${PORT}/api/docs`);
});
