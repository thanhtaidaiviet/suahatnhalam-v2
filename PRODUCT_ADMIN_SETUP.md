# 📦 Product Admin Manager - Setup Guide

## ✅ Completed Steps

1. ✅ Created `ProductManager.tsx` component with full CRUD functionality
2. ✅ Updated Admin Dashboard to include Product Management tab
3. ✅ Updated FileUploadService to use Cloudflare R2
4. ✅ Fixed backend compilation

## 🔑 Required: Generate R2 API Token (for Backend)

Your **frontend** uses the general Cloudflare API token. However, the **backend** needs a dedicated **R2 API token** with S3 permissions.

### Steps to Generate R2 API Token:

1. **Go to Cloudflare Dashboard**
   - URL: https://dash.cloudflare.com/profile/api-tokens

2. **Create API Token**
   - Click "Create Token"
   - Choose "Create Custom Token"
   - Set permissions:
     - `Account.R2 (Object Storage)` → All (or specific bucket)
     - Select your R2 bucket or "All"
   - Click "Continue to summary"
   - Copy the token (don't share!)

3. **Note: You need TWO credentials for R2:**
   - From R2 Settings → API Tokens → Create API token (we just did this)
   - From R2 Settings → API Tokens → Create an Application API token
   - You'll get: `Access Key ID` and `Secret Access Key`

   **Typical R2 API Token looks like:**
   ```
   Access Key ID: 0a1b2c3d4e5f6g7h
   Secret Access Key: abc123def456...
   ```

4. **Alternative: If you only have the token string**
   - R2 might give you a single token - use it as both Access Key ID and Secret

---

## 🔧 Configure Backend `.env`

Update `/backend/.env` with your R2 credentials:

```bash
# Cloudflare R2
CLOUDFLARE_ACCOUNT_ID=9b20d71735ec8e958264e677e40f879b
CLOUDFLARE_R2_BUCKET=ecommerce-images
CLOUDFLARE_ACCESS_KEY_ID=your_r2_access_key_id_here    # From R2 API Token
CLOUDFLARE_SECRET_ACCESS_KEY=your_r2_secret_key_here   # From R2 API Token
```

---

## 🚀 Start Services

### 1. Start Backend
```bash
cd backend
node dist/main.js
# Server should run on http://localhost:3001
```

### 2. Start Frontend
```bash
cd frontend
npm run dev
# Visit http://localhost:3003/admin to access Product Manager
```

---

## 📱 Using Product Manager

### Access Admin Dashboard
- URL: `http://localhost:3003/admin`
- Click **📦 Quản Lý Sản Phẩm** tab

### Add New Product
1. Click **➕ Thêm Sản Phẩm** button
2. Fill in product details:
   - **Tên Sản Phẩm** (Product name)
   - **Giá** (Price in VND)
   - **Số Lượng** (Stock quantity)
   - **Mô Tả** (Description)
   - **Danh Mục** (Category)
   - **SKU** (Product SKU code)
3. **Select Images**: Can upload multiple images
4. Click **➕ Thêm Mới** to create

### Edit Product
1. Find product in the list
2. Click **✏️ Sửa** button
3. Modify details and/or images
4. Click **💾 Cập Nhật** to save

### Delete Product
1. Click **🗑️ Xóa** button
2. Confirm deletion

---

## ✨ Features

- ✅ Upload multiple product images to Cloudflare R2
- ✅ Auto-optimize images (convert to WebP)
- ✅ Get CDN URLs automatically
- ✅ Create, read, update, delete products
- ✅ Preview product before saving
- ✅ Responsive admin interface
- ✅ Vietnamese language UI

---

## 🐛 Troubleshooting

### Upload fails with "401 Unauthorized"
- ❌ Wrong R2 credentials
- ✅ Check your Access Key ID and Secret in backend .env
- ✅ Verify from Cloudflare dashboard

### "No file provided" error
- ❌ Forgot to select images
- ✅ Select at least one image file

### "Invalid file" error
- ❌ File format not supported
- ✅ Use JPG, PNG, WebP, GIF

### Product not showing in list
- ❌ Database connection issue
- ✅ Check PostgreSQL is running and `DATABASE_URL` is correct
- ✅ Check backend logs

---

## 📝 Next Steps (Optional)

1. **Add Product Categories**: Admin can manage categories
2. **Product Gallery**: Show multiple images per product
3. **Stock Management**: Low stock warnings
4. **Product Reviews**: Display customer reviews
5. **Search & Filter**: Advanced product search in admin

---

## 📞 Need Help?

If you have issues:
1. Check the application console (browser DevTools)
2. Check backend server logs
3. Verify all environment variables are set correctly
