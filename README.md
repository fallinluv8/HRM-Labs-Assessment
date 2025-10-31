This project is a simple HR management system built to fulfill the technical assessment requirements. It consists of a Node.js/Express backend API and a vanilla JavaScript frontend client.

The backend API handles all logic for managing employees and leave requests , while the frontend provides a clean user interface to interact with the API.

# Features:

- Employee Management: Create, list, search, and delete employees.

- Leave Management: Create leave requests and list all requests.

- Bonus Feature: Approve pending leave requests from the frontend.

- Combined Server: The Express server is configured to serve both the REST API and the static frontend application from a single source.

├── backend/
│ ├── src/
│ │ ├── routes/
│ │ ├── stores/
│ │ ├── app.js  
│ │ └── server.js  
│ └── package.json
│
├── frontend/
│ ├── assets/
│ ├── components/
│ ├── js/
│ ├── styles/
│ ├── index.html
│ └── main.js
│
└── README.md

# How to Run

This project is configured to run both the frontend and backend from a single command.

1. Navigate to the backend directory: cd backend
2. Install dependencies: npm install
3. Start the server: npm start
4. Open the application: The Express server will automatically serve the frontend/index.html file and handle all API requests.

# API Endpoints

- Employees

          GET /employees

          POST /employees

          GET /employees/:id

          DELETE /employees/:id

- Leave Requests

          GET /leave

          POST /leave

          PATCH /leave/:id/approve
