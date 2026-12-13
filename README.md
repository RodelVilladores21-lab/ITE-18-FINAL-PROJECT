# AgriTrack Backend (Starter)

A NestJS + MySQL REST API for farm tracking. Payment features are intentionally excluded.

## Requirements
- Node.js 18+ (20 LTS recommended)
- MySQL 8+

## Setup
1. Create a MySQL database: `CREATE DATABASE agritrack;`
2. Copy `.env.example` to `.env` and update database credentials and `JWT_SECRET`.
3. Install packages: `npm install`
4. Start in development: `npm run start:dev`
5. API base URL: `http://localhost:3000/api`

The starter uses TypeORM `synchronize: true` for local development. **Do not use synchronize in production**; use migrations instead.

## Register and login
`POST /api/auth/register` body:
```json
{"full_name":"Farm Manager","email":"manager@example.com","password":"password123"}
```
Registration creates a manager account. For the first admin account, manually update a user role in MySQL:
`UPDATE users SET role='admin' WHERE email='your-email@example.com';`

`POST /api/auth/login` body:
```json
{"email":"manager@example.com","password":"password123"}
```
Use returned token as `Authorization: Bearer <token>` for protected routes.

## Endpoints
| Module | Routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login` |
| Users | `/users` CRUD (admin only) |
| Farms | `/farms` CRUD |
| Farm members | `GET/POST /farm-members`, `DELETE /farm-members/:farmId/:userId` |
| Crop types | `/crop-types` CRUD |
| Crops | `/crops` CRUD |
| Plantings | `/plantings` CRUD |
| Harvests | `/harvests` CRUD |
| Inventory | `/inventory` CRUD |
| Activities | `/activities` CRUD |
| Analytics | `GET /analytics/dashboard` |

`GET` endpoints require a token. Roles restrict create/update endpoints. Deletes are admin-only in this starter, except farm-member removal by admin/manager.

## Sample requests
Create farm:
```json
{"name":"Demo Farm","location":"Butuan City","area_hectares":2.5,"owner_user_id":1}
```
Create crop:
```json
{"name":"Tomato","variety":"Cherry","crop_type_id":1,"description":"Sample crop"}
```
Create planting:
```json
{"farm_id":1,"crop_id":1,"planted_area_hectares":0.5,"planting_date":"2026-11-28","expected_harvest_date":"2027-02-28","status":"growing"}
```
Create harvest:
```json
{"planting_id":1,"harvest_date":"2027-02-28","quantity":120,"unit":"kg","notes":"First harvest","recorded_by":1}
```
Create inventory:
```json
{"farm_id":1,"item_name":"Organic fertilizer","quantity":25,"unit":"kg","low_stock_threshold":5,"notes":"Storage shed"}
```
Create activity:
```json
{"farm_id":1,"planting_id":1,"activity_type":"watering","activity_date":"2026-11-28","description":"Watered tomato plot","recorded_by":1}
```

## Important limitations before final project
This is a learning starter, not production-ready. Farm-level authorization checks are not yet fully enforced on every record; validate user farm assignments and role permissions before real deployment. Add DTOs per module, migrations, audit logging, rate limiting, secure secrets, and comprehensive tests. Inventory CRUD tracks stock records but does not yet automatically deduct supplies or add harvested produce.
