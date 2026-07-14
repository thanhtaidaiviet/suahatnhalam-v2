# Ghi chú thay đổi local

## Cho phép chỉnh Hero và sản phẩm scroll từ Admin — 2026-07-14

- Hero Admin chỉnh được tiêu đề, mô tả, màu chữ, ảnh/chai desktop, ảnh mobile và 4 màu riêng của Hero.
- Product Admin có nhóm “Hiển thị trong phần sản phẩm cuộn ở trang Home”: bật/tắt, thứ tự, nhãn nhỏ, ghi chú, màu nền, nền vùng ảnh, màu nhấn và màu chữ.
- Trang Home đọc Hero đang active và cấu hình `attributes.home` của sản phẩm; dữ liệu cũ chưa cấu hình vẫn có giá trị mặc định tương thích.
- Bổ sung trường JSONB `settings` cho Hero. Local đã tự đồng bộ schema; trước khi lên dev/prod cần migration cơ sở dữ liệu rõ ràng.
- Sửa cảnh báo hydration cũ của CSS Footer để local không còn bảng lỗi đỏ.
- Đã chạy `frontend npm run type-check`, build frontend/backend và rebuild Docker local thành công.
- Đã kiểm tra Home tại `http://localhost:3300`: Hero/scroll render đúng, không còn runtime overlay. Dev và production chưa thay đổi.

## Đồng bộ trang chủ local với dev — 2026-07-13

- Đã khôi phục chính xác `frontend/app/page.tsx` và component trang chủ theo frontend dev đang chạy.
- Đã xóa các file giao diện thử nghiệm không còn được sử dụng.
- Đã đối chiếu checksum source local với container `ecommerce-frontend-dev`.
- Chỉ cập nhật local; dev và production không thay đổi.
