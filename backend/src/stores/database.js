//backend/src/stores/database.js
const db = {
  employees: [
    { id: 1, name: 'Nguyen Van Am7', department: 'IT', leaveBalance: 3 },
    { id: 2, name: 'Tran Thi Bm7', department: 'HR', leaveBalance: 5 },
    { id: 3, name: 'Le Van Cm7', department: 'Finance', leaveBalance: 2 },
    { id: 4, name: 'Pham Thi Dm7', department: 'Marketing', leaveBalance: 4 },
    { id: 5, name: 'Nguyen Van Gm7', department: 'IT', leaveBalance: 5 },
  ],
  leaves: [],
};
module.exports = db;
