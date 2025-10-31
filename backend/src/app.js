// backend/src/app.js
const express = require('express');
const path = require('path');

const app = express();

app.use(express.json());

// ===== Routers =====
const employeesRouter = require('./routes/employees.routes');
const leaveRouter = require('./routes/leave.routes');

app.use('/employees', employeesRouter);
app.use('/leave', leaveRouter);

const frontendPath = path.join(__dirname, '../../frontend');
app.use(express.static(frontendPath));

app.get(/^\/(?!employees|leave)(.*)$/, (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.use((req, res, next) => {
  if (req.path.startsWith('/employees') || req.path.startsWith('/leave')) {
    return res.status(404).json({ error: 'Not Found' });
  }
  next();
});

module.exports = app;
