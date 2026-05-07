# 🛍️ E-Commerce Platform - Phase 1 (Monolith)

This is a complete, production-ready e-commerce platform built with modern technologies.

## 📦 Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TailwindCSS, Zustand
- **Backend**: NestJS, PostgreSQL, TypeORM
- **Database**: PostgreSQL
- **Development**: Docker, Docker Compose
- **Authentication**: JWT

## 📁 Project Structure

```
ecommerce-platform/
├── backend/                 # NestJS Backend
│   ├── src/
│   │   ├── modules/        # Feature modules
│   │   ├── common/         # Shared utilities
│   │   ├── config/         # Configuration
│   │   └── main.ts         # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env
│   └── Dockerfile
│
├── frontend/                # Next.js Frontend
│   ├── app/                # Pages (App Router)
│   ├── components/         # Atomic design components
│   ├── lib/                # API clients, hooks, utils
│   ├── store/              # Zustand state management
│   ├── types/              # TypeScript types
│   ├── package.json
│   ├── next.config.js
│   └── .env.local
│
├── docker-compose.yml      # Docker Compose setup
└── README.md               # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- npm or yarn

### Installation

1. **Clone and navigate to project**
```bash
cd SuaHatNhaLam
```

2. **Start services with Docker Compose**
```bash
docker-compose up -d
```

3. **Install backend dependencies**
```bash
cd backend
npm install
```

4. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

### Running Locally (Without Docker)

**Backend:**
```bash
cd backend
npm install
npm run start:dev
# Runs on http://localhost:3001
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

**PostgreSQL:**
Make sure PostgreSQL is running on `postgres://postgres:postgres@localhost:5432/ecommerce`

## 📚 Available Endpoints

### Auth
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/me` - Get current user

### Users
- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update profile
- `GET /users` - Admin: List all users
- `DELETE /users/:id` - Admin: Delete user

### Products
- `GET /products` - List products (paginated, filterable)
- `GET /products/search?q=...` - Search products
- `GET /products/:id` - Get product details
- `GET /products/category/:categoryId` - Get by category
- `POST /products` - Admin: Create product
- `PUT /products/:id` - Admin: Update product
- `DELETE /products/:id` - Admin: Delete product

### Categories
- `GET /categories` - List categories
- `GET /categories/:id` - Get category
- `POST /categories` - Admin: Create
- `PUT /categories/:id` - Admin: Update
- `DELETE /categories/:id` - Admin: Delete

### Cart
- `GET /cart` - Get user's cart
- `POST /cart/items` - Add item
- `PUT /cart/items/:productId` - Update item quantity
- `DELETE /cart/items/:productId` - Remove item
- `DELETE /cart` - Clear cart

### Orders
- `POST /orders` - Create order
- `GET /orders` - Get user's orders
- `GET /orders/:id` - Get order details
- `PUT /orders/:id/status` - Admin: Update order status
- `POST /orders/:id/confirm-payment` - Confirm payment

## 🔐 Environment Variables

### Backend (.env)
```
NODE_ENV=development
PORT=3001
DATABASE_URL=postgres://postgres:postgres@localhost:5432/ecommerce
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRATION=7d
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_NAME=EcommercePlatform
```

## 🗂️ Database Tables (PostgreSQL)

- **users**
- **products**
- **categories**
- **carts**
- **orders**
- **admins**
- **hero_images**
- **benefits**
- **reviews**

## 🧪 Testing

Backend:
```bash
cd backend
npm test          # Run tests
npm run test:cov  # With coverage
```

Frontend:
```bash
cd frontend
npm test
```

## 📦 Building for Production

**Backend:**
```bash
cd backend
npm run build
# Output in dist/
```

**Frontend:**
```bash
cd frontend
npm run build
# Output in .next/
```

## 🸧 Docker Build

```bash
docker-compose up --build
```

## 📖 Documentation

- API Docs: `http://localhost:3001/api/docs` (Swagger)
- Frontend Storybook: `npm run storybook` (when configured)

## 🔄 Development Workflow

1. Create feature branch
2. Make changes
3. Run tests
4. Commit and push
5. Create pull request

## 📋 Key Features Implemented

✅ User Authentication (JWT)
✅ Product Management
✅ Search & Filter
✅ Shopping Cart
✅ Order Management
✅ User Profiles
✅ Admin Features
✅ Error Handling
✅ Input Validation
✅ API Documentation

## 🛣️ Roadmap (Phase 2+)

- [ ] Payment Integration (Stripe)
- [ ] Email Notifications
- [ ] Product Reviews & Ratings
- [ ] Wishlist Feature
- [ ] Advanced Admin Dashboard
- [ ] Analytics
- [ ] Microservices Migration
- [ ] Real-time Notifications

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📝 License

MIT License - See LICENSE file for details

## 💬 Support

For issues and questions:
1. Check existing issues
2. Create new issue with details
3. Include error messages and logs

---

**Happy Coding! 🚀**

Built with ❤️ from the community
