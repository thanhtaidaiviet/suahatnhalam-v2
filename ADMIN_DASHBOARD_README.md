# Admin Dashboard Setup Guide

## Overview
This admin dashboard provides a complete interface for managing your ecommerce site's products and hero section. It includes authentication, file uploads to Cloudflare R2, and a clean, intuitive UI.

## Features

✅ **Admin Authentication**
- Simple login with hardcoded credentials (for demonstration)
- Protected admin routes
- Logout functionality

✅ **Product Management**
- Create, read, update, and delete products
- Image upload to Cloudflare R2 with CDN URLs
- Product listing with cards
- Form validation
- Confirmation dialogs before deletion

✅ **Hero Section Management**
- Edit hero section title, subtitle, and CTA text
- Upload custom background images
- Real-time preview

✅ **User Experience**
- Toast notifications for success/error messages
- Confirmation dialogs for destructive actions
- Responsive design with soft pink theme
- Loading states and error handling
- Clean sidebar navigation

## Demo Credentials

**Username:** `admin`  
**Password:** `admin123`

⚠️ **Important:** Change these credentials in production! See [Production Setup](#production-setup)

## Directory Structure

```
frontend/
├── app/
│   ├── admin/
│   │   ├── layout.tsx              # Admin layout with auth protection
│   │   ├── login/
│   │   │   └── page.tsx            # Login page
│   │   ├── page.tsx                # Hero section management
│   │   └── products/
│   │       └── page.tsx            # Product management
│   └── api/
│       ├── products/
│       │   ├── route.ts            # GET all, POST create
│       │   └── [id]/
│       │       └── route.ts        # GET, PUT, DELETE single
│       ├── hero/
│       │   └── route.ts            # GET, PUT hero content
│       └── upload/
│           └── route.ts            # Image upload to Cloudflare
├── components/
│   └── admin/
│       ├── AdminSidebar.tsx        # Sidebar navigation
│       ├── AdminHeader.tsx         # Page header
│       ├── ProductForm.tsx         # Product create/edit form
│       ├── ProductList.tsx         # Product grid
│       ├── Toast.tsx               # Toast notifications
│       └── ConfirmDialog.tsx       # Confirmation dialogs
├── lib/
│   ├── auth.ts                     # Authentication utilities
│   └── hooks/
│       ├── useToast.ts             # Toast hook
│       └── useConfirm.ts           # Confirm dialog hook
└── data/
    ├── products.json               # Products storage (auto-created)
    └── hero.json                   # Hero content storage (auto-created)
```

## Getting Started

### 1. Installation
The admin dashboard is already integrated. No additional packages needed! It uses:
- Next.js 14 (App Router)
- Tailwind CSS
- React Hook Form
- Lucide React Icons
- Native File API

### 2. Environment Setup
Ensure your `.env.local` has Cloudflare credentials:

```env
# Cloudflare R2 Configuration
CLOUDFLARE_API_TOKEN=your_api_token
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_R2_BUCKET=your_bucket_name
NEXT_PUBLIC_CDN_URL=https://your-cdn.r2.cloudflarestorage.com
```

### 3. Running the Application

```bash
# Start the development server
npm run dev

# Open in browser
# Navigate to http://localhost:3000/admin/login
```

### 4. Access Admin Dashboard

1. Go to [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
2. Login with:
   - Username: `admin`
   - Password: `admin123`
3. You'll be redirected to the hero section management page

## API Endpoints

### Products

#### GET /api/products
Fetch all products

```bash
curl http://localhost:3000/api/products
```

#### POST /api/products
Create a new product

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Product Name",
    "price": 29.99,
    "image": "https://cdn-url/image.jpg",
    "description": "Product description"
  }'
```

#### GET /api/products/[id]
Fetch a specific product

```bash
curl http://localhost:3000/api/products/1234567890
```

#### PUT /api/products/[id]
Update a product

```bash
curl -X PUT http://localhost:3000/api/products/1234567890 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Name",
    "price": 39.99,
    "description": "Updated description"
  }'
```

#### DELETE /api/products/[id]
Delete a product

```bash
curl -X DELETE http://localhost:3000/api/products/1234567890
```

### Hero Section

#### GET /api/hero
Fetch hero section content

```bash
curl http://localhost:3000/api/hero
```

#### PUT /api/hero
Update hero section content

```bash
curl -X PUT http://localhost:3000/api/hero \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Title",
    "subtitle": "New subtitle",
    "backgroundImage": "https://cdn-url/hero.jpg",
    "cta": "Shop Now"
  }'
```

### Image Upload

#### POST /api/upload
Upload an image to Cloudflare R2

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@/path/to/image.jpg"
```

Response:
```json
{
  "success": true,
  "url": "https://your-cdn.r2.cloudflarestorage.com/1723456789_abc123_image.jpg",
  "filename": "1723456789_abc123_image.jpg"
}
```

## Data Storage

The admin dashboard currently uses **JSON file storage** for simplicity:

- **Products:** Stored in `data/products.json`
- **Hero Content:** Stored in `data/hero.json`

Both files are automatically created when the application first runs.

### Sample Product Data

```json
{
  "id": "1723456789",
  "name": "Premium Tea",
  "price": 24.99,
  "image": "https://cdn.example.com/tea.jpg",
  "description": "High-quality organic tea",
  "createdAt": "2024-04-06T10:30:00.000Z",
  "updatedAt": "2024-04-06T10:30:00.000Z"
}
```

### Sample Hero Data

```json
{
  "title": "Welcome to Our Store",
  "subtitle": "Discover amazing products handcrafted with care",
  "backgroundImage": "https://cdn.example.com/hero.jpg",
  "cta": "Shop Now",
  "updatedAt": "2024-04-06T10:30:00.000Z"
}
```

## Production Setup

### 1. Change Authentication
Update `/lib/auth.ts` to use a proper authentication system (NextAuth, Auth0, etc.):

```typescript
// BEFORE (Demo)
export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
};

// AFTER (Production - use environment variables)
export const ADMIN_CREDENTIALS = {
  username: process.env.ADMIN_USERNAME!,
  password: process.env.ADMIN_PASSWORD!,
};
```

### 2. Use Real Database
Replace JSON file storage with PostgreSQL (the NestJS app uses TypeORM + Postgres):

```typescript
// Example with SQLite
import Database from 'better-sqlite3';
const db = new Database('ecommerce.db');
```

### 3. Add Database Models

Consider using an ORM like Prisma:

```typescript
// schema.prisma
model Product {
  id        String   @id @default(cuid())
  name      String
  price     Float
  image     String
  description String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model HeroContent {
  id                String @id @default(cuid())
  title             String
  subtitle          String
  backgroundImage   String
  cta               String
  updatedAt         DateTime @updatedAt
}
```

### 4. Implement Proper Authorization

```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Add JWT token validation, role-based access, etc.
  const token = request.cookies.get('admin_token');
  
  if (!token && request.nextUrl.pathname.startsWith('/admin')) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }
}

export const config = {
  matcher: ['/admin/:path*'],
};
```

## Customization

### Change Theme Colors
Edit the color values in component files. The default theme uses soft pink (`#C9637B`):

```typescript
// Example: AdminSidebar.tsx
className={`bg-pink-100 text-pink-700 border-l-4 border-pink-600`}

// Change to your preferred color
className={`bg-blue-100 text-blue-700 border-l-4 border-blue-600`}
```

### Modify Form Fields
Edit `ProductForm.tsx` and admin `page.tsx` to add/remove fields:

```typescript
// Add new field to product
const [formData, setFormData] = useState({
  name: '',
  price: 0,
  image: '',
  description: '',
  sku: '',  // New field
  category: '', // New field
});
```

### Customize Admin Routes
All admin pages are in `/app/admin/`. Protect them by adding authentication checks in the layout.

## Troubleshooting

### Issue: Images not uploading
- Check Cloudflare credentials in `.env.local`
- Ensure R2 bucket exists and is accessible
- Check browser console for detailed error messages

### Issue: Products not saving
- Ensure `data/` directory has write permissions
- Check that `data/products.json` exists and is valid JSON
- Review server logs for errors

### Issue: Can't login
- Clear browser cookies and localStorage
- Check demo credentials: `admin` / `admin123`
- Verify JavaScript is enabled

### Issue: Styling looks broken
- Clear Next.js cache: `rm -rf .next`
- Rebuild: `npm run build`
- Ensure Tailwind CSS is properly configured

## Next Steps

1. **Add more product fields** - SKU, category, stock quantity, etc.
2. **Implement product filters/search** - Find products easily
3. **Add bulk actions** - Import/export CSV
4. **Create user management** - Manage admin users
5. **Add analytics dashboard** - Track sales, views, etc.
6. **Implement audit logs** - Track admin actions
7. **Add email notifications** - Notify on sales, low stock, etc.
8. **Setup automatic backups** - Backup product data regularly

## Support & Documentation

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [React Hook Form Documentation](https://react-hook-form.com/)

---

**Created:** April 6, 2024  
**Version:** 1.0.0  
**Last Updated:** April 6, 2024
