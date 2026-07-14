# Quy trình thay đổi và triển khai

Áp dụng cho mọi thay đổi trong repository này.

## Thứ tự bắt buộc

1. Ghi lại nội dung mới hoặc nội dung đã thay đổi trong phần bàn giao.
2. Chạy và kiểm tra trên môi trường local.
3. Chỉ push/deploy lên môi trường dev sau khi local đã đạt.
4. Kiểm tra môi trường dev và chờ người dùng duyệt.
5. Chỉ push/deploy lên production sau khi dev đã được duyệt rõ ràng.

Không được bỏ qua môi trường dev để đi thẳng từ local lên production.

## Nội dung cần ghi chú khi bàn giao

- File hoặc khu vực đã thay đổi.
- Tính năng/giao diện mới.
- Các kiểm tra đã chạy và kết quả.
- Môi trường hiện đang chạy: local, dev hay production.
- Việc còn lại hoặc lỗi đã biết.

## Quyền triển khai

- Không tự push, deploy dev hoặc deploy production nếu người dùng chưa yêu cầu.
- Production luôn cần xác nhận rõ ràng sau khi người dùng đã kiểm duyệt bản dev.
- Giữ nguyên và không ghi đè các thay đổi không liên quan đang có trong working tree.
