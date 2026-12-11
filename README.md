# AgriTrack Vue 3 frontend demo

## Run
1. Install Node.js LTS.
2. Extract this folder and open it in VS Code.
3. Open a terminal in the project folder.
4. Run `npm install`.
5. Run `npm run dev`.
6. Open the localhost address Vite displays (normally http://localhost:5173).

## Demo login
Email: `admin@agritrack.com`
Password: `password123`

## Features
Dashboard, Farms, Plantings, Crops, Harvests, Rejected/Damaged crop records, Inventory, Excel import/export, search, edit/delete, and browser localStorage persistence.

## Excel import columns
Harvests: `farmId, cropId, date, quantity, unit, notes`
Rejected/Damaged: `farmId, cropId, date, lossType, quantity, unit, reason, notes`
Inventory: `name, quantity, unit, reorderLevel`

Farm and crop IDs must match existing records. Exported reports include related farm/crop names as extra columns; for import, use the ID columns.

## Important
This is a frontend-only demonstration. Login is hard-coded and data is saved in browser localStorage. It is NOT secure authentication and is NOT a shared database. Do not use real private data. For production, connect to a backend API over HTTPS and enforce authentication/authorization on the server. A frontend route guard or localStorage check cannot secure private records.
