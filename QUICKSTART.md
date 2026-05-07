## Quick Start - Admin Dashboard

Welcome to your new admin dashboard! Here's how to get up and running in 5 minutes.

### Step 1: Login to Admin Dashboard

1. Start the development server:
   ```bash
   cd frontend
   npm run dev
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:3000/admin/login
   ```

3. Login with demo credentials:
   - **Username:** `admin`
   - **Password:** `admin123`

### Step 2: Manage Your Hero Section

Once logged in, you'll see the **Hero Section Management** page:

1. **Edit Title** - Change your homepage hero title
2. **Edit Subtitle** - Update the hero subtitle/description
3. **Edit CTA Button** - Customize the call-to-action text
4. **Upload Background Image** - Add a featured background image
5. **Save Changes** - Click "Save Changes" to publish

✨ **Pro Tip:** The hero section updates are applied to your homepage immediately!

### Step 3: Manage Products

Click on **Products** in the sidebar to access product management:

#### Create a New Product:
1. Click **+ Add Product** button
2. Fill in the form:
   - **Product Name** (required)
   - **Price** (required, must be > 0)
   - **Description** (optional)
   - **Product Image** (required - upload a JPG/PNG)
3. Click **Create Product**

#### Edit an Existing Product:
1. Click the **Edit** button on any product card
2. Modify the fields
3. Click **Update Product**

#### Delete a Product:
1. Click the **Delete** button on any product card
2. Confirm the action in the popup
3. Product is immediately removed

### Step 4: Upload Images

The admin dashboard automatically uploads images to **Cloudflare R2**:

1. **When creating/editing a product:**
   - Click the upload area or select a file
   - Choose an image (JPG, PNG, WebP, etc.)
   - The image is automatically uploaded to Cloudflare
   - A CDN URL is generated and saved

2. **Image Performance:**
   - Your images are served from a global CDN
   - Images are cached worldwide
   - Fast loading times for customers

### Features Overview

#### Authentication ✅
- Simple login page with demo credentials
- Protected admin routes (redirect to login if not authenticated)
- Logout functionality

#### Dashboard Layout ✅
- **Sidebar Navigation** - Quick access to all sections
- **Responsive Design** - Works on desktop, tablet, mobile
- **Clean UI** - Modern soft pink theme

#### User Experience ✅
- **Toast Notifications** - Success/error messages pop up
- **Confirmation Dialogs** - Confirm before deleting
- **Loading States** - Visual feedback while saving
- **Form Validation** - Error messages for invalid inputs

#### Product Management ✅
- **Grid View** - See all products at a glance
- **Quick Actions** - Edit/delete buttons on each product
- **Image Support** - Upload and store product images
- **Timestamps** - See when products were created

#### Hero Section Management ✅
- **Real-time Preview** - See image preview while uploading
- **Multiple Fields** - Title, subtitle, CTA, background image
- **Responsive Images** - Images adapt to all screen sizes

### API Integration

The admin dashboard provides REST APIs you can use from your frontend:

**Fetch all products:**
```javascript
const products = await fetch('/api/products').then(r => r.json());
```

**Fetch hero content:**
```javascript
const hero = await fetch('/api/hero').then(r => r.json());
```

**Upload an image:**
```javascript
const formData = new FormData();
formData.append('file', file);
const result = await fetch('/api/upload', {
  method: 'POST',
  body: formData
}).then(r => r.json());
```

See `FRONTEND_API_INTEGRATION.md` for complete API documentation.

### Data Storage

Currently, all data is stored in JSON files:
- **Products:** `data/products.json`
- **Hero Content:** `data/hero.json`

The NestJS backend uses **PostgreSQL** (TypeORM). For the admin demo that still reads JSON in some paths, production should use the same Postgres API as the shop.

### Security Notes ⚠️

**For Development Only:**
- Demo credentials are hardcoded
- No encryption on stored passwords
- No audit logging

**For Production:**
1. Change authentication method (use NextAuth, Auth0, etc.)
2. Implement real user management
3. Add role-based access control
4. Use environment variables for credentials
5. Implement audit logging
6. Add HTTPS/SSL
7. Use a proper database

### Customization

#### Change Colors
Edit component files to change the theme:
- Main color: `bg-pink-600` → change to `bg-blue-600`, `bg-purple-600`, etc.
- Search and replace across admin components

#### Add More Fields
Edit the form components to add more product fields:
- SKU, Category, Tags
- Stock level, Weight
- Manufacturer, Supplier info

#### Change Layout
Modify `AdminSidebar.tsx` to customize:
- Sidebar position (left, right, top, bottom)
- Navigation items
- Header/footer content

### Troubleshooting

**Q: I can't login**
A: Clear browser cache and cookies, verify credentials are: admin / admin123

**Q: Images aren't uploading**
A: Check that Cloudflare credentials are set in .env.local

**Q: Data isn't saving**
A: The `data/` directory might not have write permissions. Check:
   ```bash
   ls -la data/
   chmod 755 data/
   ```

**Q: I see a blank screen**
A: Check browser console for errors (F12 > Console tab)

### Next Steps

1. **Customize Colors** - Update the soft pink theme to match your brand
2. **Add Product Categories** - Extend the product form with categories
3. **Implement Search** - Add a search box to find products quickly
4. **Set Up Database** - Migrate from JSON to a real database
5. **Add User Management** - Create multiple admin accounts
6. **Analytics Dashboard** - Track sales, views, and conversions

### Documentation

- [Admin Dashboard README](ADMIN_DASHBOARD_README.md) - Complete documentation
- [API Integration Guide](FRONTEND_API_INTEGRATION.md) - How to use APIs
- [Next.js Docs](https://nextjs.org/docs) - Framework documentation
- [Tailwind Docs](https://tailwindcss.com/docs) - Styling documentation

### Support

If you encounter issues:

1. Check the browser console (F12) for errors
2. Review the server logs in your terminal
3. Ensure all environment variables are set correctly
4. Compare your setup with the documentation

---

**Happy Admin-ing! 🎉**

Need help? Refer to the comprehensive documentation in `ADMIN_DASHBOARD_README.md`
