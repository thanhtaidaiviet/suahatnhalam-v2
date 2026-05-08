# 🚀 Khắc phục lỗi kẹt domain Localhost trong Next.js

## Nguyên nhân thực sự (Tại sao luôn bị localhost)
Vấn đề là do file `frontend/next.config.js` đã khai báo cứng (hardcode) giá trị fallback cho `env` lúc build:
```javascript
// TRƯỚC ĐÂY (SAI)
env: {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
}
```
Vì Next.js "đóng gói" (bake-in) biến môi trường này vào code tĩnh ngay lúc chạy `npm run build`. Nên nếu bạn build Docker mà quên pass biến này hoặc Docker dùng cache cũ, Next.js sẽ vĩnh viễn lấy chữ `http://localhost:3001` nạp vào toàn bộ source code của bạn (dù bạn có đổi file trên server thế nào đi nữa).

## Giải pháp đã thực hiện

**1. Sửa `frontend/next.config.js` tự động nhận diện Production:**
Đã đổi thành:
```javascript
env: {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === 'production' ? 'https://api-prod.suahatnhalam.xyz' : 'http://localhost:3001'),
}
```
→ Giờ đây, chỉ cần `NODE_ENV=production` (lúc build), nó sẽ **TỰ ĐỘNG CHỐT** API Domain là `https://api-prod.suahatnhalam.xyz` mà không bao giờ bị rơi về localhost nữa.

**2. Gỡ bỏ fallback cồng kềnh trong code:**
Mình đã đi qua tất cả file `.ts` và `.tsx` xoá các đoạn fallback `|| 'http://localhost:3001'` hoặc `|| '/api'` để code sạch và tuân thủ chặt chẽ cấu hình trung tâm trong `next.config.js`.

**3. Đổi cấu hình Dockerfile production:**
Giờ `Dockerfile.prod` sẽ auto dùng domain production luôn:
```dockerfile
ARG NEXT_PUBLIC_API_URL=https://api-prod.suahatnhalam.xyz
```

## Cách Deploy Lại Ngay Bây Giờ (Quan trọng)

Vì Next.js lấy tĩnh biến `NEXT_PUBLIC`, bạn **BẮT BUỘC PHẢI BUILD LẠI FRONTEND TỪ ĐẦU (clear cache)** để loại bỏ code localhost cũ.

Hãy chạy lệnh này trên server:

```bash
# 1. Dừng ứng dụng
docker-compose -f docker-compose.prod.yml down

# 2. Xóa các file .next cache nếu bạn đang pull code (Nếu dùng docker thì Docker đã lo)
# 3. BUILD LẠI KHÔNG DÙNG CACHE (Bắt buộc)
docker-compose -f docker-compose.prod.yml build --no-cache frontend

# 4. Khởi động lại
docker-compose -f docker-compose.prod.yml up -d
```

## Kiểm tra lại xem đã nhận API domain chưa

Truy cập website của bạn, bật F12 (DevTools) > Network. Khi page tải, bạn sẽ thấy nó tự động call đến `https://api-prod.suahatnhalam.xyz/api/...` thay vì localhost hay `/api/...`.

**Về CORS lúc này:** 
Yên tâm vì backend (ở nhánh trước) mình đã cấu hình để cho phép gốc domain front-end (`https://suahatnhalam.xyz`) đi xuyên qua rồi! Mọi thứ sẽ trơn tru!