//backend/src/routes/leave.routes.js
const express = require('express');
const router = express.Router();
const db = require('../stores/database');

// POST  create leave
router.post('/', (req, res) => {
  const { employeeId, startDate, endDate, reason } = req.body;

  // check required fields
  if (!employeeId || !startDate || !endDate || !reason) {
    return res.status(400).json({ error: 'Missing data' });
  }

  //
  const start = new Date(startDate);
  const end = new Date(endDate);
  const today = new Date();

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return res.status(400).json({ error: 'Invalid start or end date' });
  }

  //
  const todayDateOnly = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const startDateOnly = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate()
  );

  // 3) startDate >= hôm nay
  if (startDateOnly < todayDateOnly) {
    return res.status(400).json({
      error: 'Start date must be greater than or equal to current date',
    });
  }

  // 4) endDate > startDate
  if (end <= start) {
    return res
      .status(400)
      .json({ error: 'The end date must be after the start date.' });
  }

  // find employee
  const emp = db.employees.find((e) => String(e.id) === String(employeeId));
  if (!emp) {
    return res.status(404).json({ error: 'can not find employee' });
  }

  // check leaveBalance
  if (emp.leaveBalance <= 0) {
    return res.status(400).json({ error: 'End of holiday, cannot create' });
  }

  // reduce leaveBalance
  emp.leaveBalance -= 1;
  if (emp.leaveBalance < 0) {
    emp.leaveBalance = 0; // reset 0
  }

  //
  const newLeave = {
    id: db.leaves.length + 1,
    employeeId,
    startDate,
    endDate,
    reason,
    approved: false,
  };

  db.leaves.push(newLeave);

  return res.status(201).json(newLeave);
});

// GET /leave
router.get('/', (req, res) => {
  res.json(db.leaves);
});

// /leave/:id/approve
router.patch('/:id/approve', (req, res) => {
  const id = req.params.id;
  const leave = db.leaves.find((l) => String(l.id) === String(id));

  if (!leave) {
    return res.status(404).json({ error: 'No leave found' });
  }

  if (leave.approved) {
    return res
      .status(400)
      .json({ error: 'The leave application has been approved.' });
  }

  leave.approved = true;
  return res.json({
    message: 'Leave application approved successfully',
    leave,
  });
});

module.exports = router;
