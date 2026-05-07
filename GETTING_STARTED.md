# Starting Phase 1 - Monolith Setup

## What's Included

### Backend (NestJS)

- Core application structure
- Authentication Module (JWT)
- Users Module (CRUD operations)
- Products Module (with search & filtering)
- Categories Module
- Cart Module
- Orders Module
- Common utilities (decorators, guards, interceptors, filters)
- PostgreSQL via TypeORM
- Global exception handling
- Request logging
- Input validation (class-validator)
- Swagger documentation
- Environment configuration

### Frontend (Next.js)

- Next.js 14 App Router setup
- TypeScript configuration
- TailwindCSS styling
- State Management (Zustand) — auth store, cart store
- API Client Layer (axios with interceptors)
- Type definitions for entities
- Basic layout and components
- Home page
- Authentication flows

### DevOps & Infrastructure

- Docker configuration (backend)
- Docker Compose setup (PostgreSQL, Redis, Backend, Frontend)
- Environment files (.env examples)
- .gitignore files

## Next Steps

### 1. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Start Development

**Option A: Using Docker Compose**

```bash
docker-compose up -d
# Frontend dev can be: cd frontend && npm run dev
```

**Option B: Local Development**

```bash
# Terminal 1 — PostgreSQL (if not using Docker)
# Ensure DATABASE_URL matches your local Postgres, e.g.:
# postgres://postgres:postgres@localhost:5432/ecommerce

# Terminal 2 — Backend
cd backend
npm run start:dev

# Terminal 3 — Frontend
cd frontend
npm run dev
```

### 3. Create Initial Data

1. Register a new user via `/register` endpoint
2. Promote admin user in the database if needed
3. Create sample categories and products (admin or seed script)

### 4. Start Building Features

See README.md for feature checklist.

## Testing

```bash
cd backend && npm test
cd ../frontend && npm test
```

## Documentation

- Architecture: refer to workspace docs
- API Docs: run backend and visit `/api/docs`

## Security Notes

1. Never commit `.env` files
2. Change `JWT_SECRET` in production
3. Configure `CORS_ORIGIN` for your domain
4. Use strong database credentials in production

## Troubleshooting

**PostgreSQL connection error**

- Ensure Postgres is running (`docker-compose up -d` or local install)
- Verify `DATABASE_URL` in `backend/.env` matches your instance

**Port already in use**

```bash
lsof -i :3001
kill -9 PID
```

**Dependencies issues**

```bash
rm -rf node_modules package-lock.json
npm install
```

---

Ready to build? Start with the backend setup.
