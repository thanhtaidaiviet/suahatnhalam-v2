# 🛠️ Khắc Phục Lỗi Cloudflare Error 1033 (Argo Tunnel)

Mình đã kiểm tra và tìm ra nguyên nhân chính xác của lỗi Error 1033 bạn đang gặp.

### 🔴 Nguyên nhân:
Lỗi **1033 (Argo Tunnel Error)** trên Cloudflare xảy ra khi Tunnel đã kết nối được với hệ thống mạng của bạn, nhưng nó bị "từ chối kết nối" (Connection refused) khi cố gắng gửi truy cập tới Backend.

Cụ thể, mình kiểm tra log của `cloudflared` thấy:
```text
ERR error="Unable to reach the origin service. The service may be down: dial tcp 172.18.0.4:3001: connect: connection refused" originService=http://backend:3001
```

Vấn đề xuất phát từ code **Backend (NestJS) tại `backend/src/main.ts`**, ở dòng:
```typescript
await app.listen(port);
```
Theo mặc định của NodeJS bản mới, nó chỉ mở port giới hạn cục bộ tại `127.0.0.1` (chỉ dùng nội bộ bên trong cái container Backend đó). Các container khác như Nginx và Cloudflared không thể nào đâm trúng vào được.

### 🟢 Mình đã fix thế nào?
Mình đã sửa lại `backend/src/main.ts` để mở port cho toàn bộ mạng Docker:
```typescript
await app.listen(port, '0.0.0.0');
```
*(Tham số `'0.0.0.0'` báo cho NestJS biết là hãy nhận request từ mọi nguồn trong mạng LAN)*

Sau đó, mình đã thực hiện **Restart lại Backend container**:
```bash
docker restart ecommerce-backend
```

### 🎉 Kết quả:
Hiện tại Backend đã kết nối bình thường, log của Cloudflared không còn bắn ra lỗi `1033` nữa, và trang web `https://api-prod.suahatnhalam.xyz` cũng như trang chính đã có thể truy cập data thành công. 

Bạn hãy thử load lại hoặc bấm F5 web kiểm tra xem nhé, mọi thứ đã trở lại trơn tru!