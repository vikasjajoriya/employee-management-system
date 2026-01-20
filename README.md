# Employee Management System (EMS)

    A Role-Based Access Control (RBAC) dashboard built with **Vite** to manage employee attendance, leaves, and payroll.

## Tech Stack
* **Frontend:** React.js (Vite), Tailwind CSS, Lucide React, react-calendar
* **State Management:** Context API
* **Routing:** React Router (Protected Routes & Guards)
* **Backend:** JSON Server (Mock API)

## Key Features
* **RBAC Architecture:** Distinct dashboards for Admin, Team Lead, and Employee.
* **Smart Attendance:** Real-time Clock-In/Out.
* **Leave Workflow:** Approval system with conflict checks (Admin cannot self-approve).
* **Optimistic UI:** Instant status updates for better user experience.
* **Security:** Route Guards to prevent unauthorized URL access.

## How to Run

**Step 1: Install Dependencies**
npm install

**Step 2: Start Mock Backend (Port 5000) Open a terminal and run**
npm run json-server

**Step 3: Start React App Open a new terminal and run**
npm run dev

**Test Credentials**
Role         Email                        Password
Admin        admin@grubpac.com            123
Team-Lead    lead@grubpac.com             123
Employee     emp@grubpac.com              123
