//backend/src/routes/employees.routes.js
const express = require('express');
const router = express.Router();
const db = require('../stores/database');

// get all
router.get('/', (req, res) => {
  res.json(db.employees);
});

// create
router.post('/', (req, res) => {
  const { id, name, department, leaveBalance } = req.body;
  if (!id || !name || !department || leaveBalance === undefined) {
    return res.status(400).json({ error: 'Missing data' });
  }
  if (db.employees.some((e) => String(e.id) === String(id))) {
    return res.status(400).json({ error: 'ID already exists' });
  }
  db.employees.push({
    id,
    name,
    department,
    leaveBalance: Number(leaveBalance),
  });
  res.status(201).json({ message: 'Add employee successfully' });
});

// get ID
router.get('/:id', (req, res) => {
  const id = req.params.id;
  const employee = db.employees.find((e) => String(e.id) === String(id));
  if (!employee) {
    return res.status(404).json({ error: 'The employee does not exist.' });
  }
  res.json(employee);
});

// delete ID
router.delete('/:id', (req, res) => {
  const id = req.params.id;
  const beforeCount = db.employees.length;

  db.employees = db.employees.filter((e) => String(e.id) !== String(id));
  if (db.employees.length === beforeCount) {
    return res.status(404).json({ error: 'The employee does not exist.' });
  }
  res.json({ message: 'Employee deleted successfully' });
});

module.exports = router;
