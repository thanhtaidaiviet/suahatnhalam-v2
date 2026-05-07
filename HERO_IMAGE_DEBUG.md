# 🖼️ Hero Section Image - Debugging Guide

## 📊 Cách Hoạt Động

```
User lên trang chủ
  ↓
HeroSection component mounted
  ↓
useEffect gọi heroImagesApi.getActive()
  ↓
Frontend fetch GET http://localhost:3001/api/hero-images/active
  ↓
Backend trả về mảng hero images
  ↓
HeroSection kiểm tra: if (heroImage?.imageUrl)
  ↓
Render CdnImage component
  ↓
CdnImage render <Image> từ Next.js
  ↓
Image hiển thị trên trang
```

## 🔍 Debugging - Xem Console Logs

**Mở DevTools (F12) → Console → xem logs:**

### 1️⃣ API Load
```
[cms-api] API_BASE_URL: http://localhost:3001
[cms-api] 🔄 GET http://localhost:3001/api/hero-images/active
[cms-api] 📡 Response status: 200 OK
[cms-api] ✅ Response data: [...]
```

### 2️⃣ HeroSection Load
```
[HeroSection] 🔄 Fetching active hero images...
[HeroSection] ✅ Response: { count: 1, images: [...] }
[HeroSection] 📸 Setting hero image: { title: "...", imageUrl: "...", ... }
```

### 3️⃣ CdnImage Render
```
[CdnImage] 📸 Rendering image { src: "https://...", imageUrl: "https://...", type: "hero" }
```

---

## ⚠️ Nếu Hình Ko Hiện

### Case 1: No data in console
**Problem**: API không gọi hoặc không return data  
**Check**: API_BASE_URL để đúng? Backend chạy trên port 3001?
```bash
curl http://localhost:3001/api/hero-images/active
```

### Case 2: Response data rỗng
**Problem**: Database không có hero image active  
**Check**: 
```bash
# Xem tất cả hero images (kể inactive)
curl http://localhost:3001/api/hero-images | jq .

# Xem chỉ active
curl http://localhost:3001/api/hero-images/active | jq .
```

### Case 3: Image URL không valid
**Problem**: imageUrl không phải HTTP URL  
**Check**: Trong database, imageUrl phải:
- ✅ Bắt đầu bằng `http://` hoặc `https://`
- ✅ URL tồn tại (có thể truy cập được)
- ❌ KHÔNG phải: emoji, local path, v.v.

### Case 4: CORS lỗi
**Problem**: Browser block cross-origin request  
**Check**: Frontend xem network tab có error 403/CORS?  
**Fix**: Backend cần CORS header

---

## 🔧 API Endpoints

| Method | Endpoint | Mục đích |
|--------|----------|---------|
| GET | `/api/hero-images` | Lấy TẤT CẢ hero images (admin dùng) |
| GET | `/api/hero-images/active` | Lấy chỉ ACTIVE (trang chủ dùng) ⭐ |
| POST | `/api/hero-images` | Thêm hero image mới |
| PUT | `/api/hero-images/:id` | Update hero image |
| DELETE | `/api/hero-images/:id` | Xóa hero image |

---

## 📝 Sample Data

```json
{
  "_id": "69d37692bbfdfc0d0c9a1449",
  "title": "Sữa Hạt Handmade Tươi Mỗi Ngày",
  "imageUrl": "https://images.unsplash.com/...",
  "description": "Sữa hạt 100% tự nhiên...",
  "isActive": true,
  "createdAt": "2026-04-06T09:02:10.300Z",
  "updatedAt": "2026-04-07T03:44:57.485Z"
}
```

**Quan trọng**: `isActive` phải = `true` để hiển thị trên trang chủ!

---

## 🔑 Key Points

1. **HeroSection** (Frontend) → gọi `heroImagesApi.getActive()`
2. **heroImagesApi.getActive()** → fetch `GET /api/hero-images/active`
3. **Backend /api/hero-images/active** → trả về array images có `isActive: true`
4. **CdnImage** → render Next.js `<Image>` component
5. **Kết quả** → hình hiển thị trên trang chủ

Nếu bất cứ bước nào fail → hình ko hiện!

---

## ✅ Checklist

- [ ] Backend chạy (port 3001)?
- [ ] Database có hero image với `isActive: true`?
- [ ] imageUrl là valid HTTP URL?
- [ ] Frontend console có log từ HeroSection & CdnImage?
- [ ] CDN URL có accessible (test curl)?

Nếu hết tất cả checklist → hình sẽ hiển thị! 🎉
