# Finance Management App

A simple Vite + React app to manage customers, track product prices, change statuses, generate downloadable statements, and set targets.

Run locally:

```bash
npm install
npm run dev
```

Features:
- Add customer: name, mobile, email, products, price
- Change status by clicking "Change Status" (cycles: pending → rejected → completed)
- Statements: filter completed by Today/This Week/This Month/All Time, download CSV
- Target: set completed-target number; shows notification when reached
- Data persists in `localStorage` (key: `finance_customers_v1`)

Files:
- `src/App.jsx` — main app logic
- `src/components/CustomerForm.jsx` — add customer form
- `src/components/CustomerList.jsx` — list and status change
- `src/components/Statement.jsx` — statement generation and CSV download
- `src/utils/csv.js` — small CSV export helper

Notes:
- This initial version uses `localStorage` for persistence. For production, connect a backend.
- Let me know if you want authentication, PDF export, or server-side storage.
