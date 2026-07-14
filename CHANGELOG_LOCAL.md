# Ghi chú thay đổi local

## Giữ nét ảnh chai khi phóng lớn — 2026-07-14

- Thay cách phóng ảnh chai từ `transform: scale()` sang render trực tiếp khung ảnh ở 135% trên desktop/tablet và 125% trên mobile.
- Giữ nguyên kích thước nhìn thấy và vị trí chai, hạn chế trình duyệt raster hóa lớp ảnh nhỏ rồi nội suy phóng lớn gây mờ.
- Kiểm tra local với dữ liệu dev: nắp và nhãn chai nét hơn, desktop/mobile không bị cắt và console không có lỗi; frontend production build và type-check đều đạt.
- Môi trường bàn giao: dev; production chưa thay đổi và đang chờ người dùng duyệt bản dev.

## Phóng lớn ảnh chai thật và dùng dữ liệu dev khi kiểm tra local — 2026-07-14

- Phóng riêng ảnh chai thật trong Hero thêm 35% trên desktop/tablet và 25% trên mobile để bù khoảng trắng của file ảnh vuông từ CMS; chai minh họa CSS không bị ảnh hưởng.
- `frontend-local` mặc định đọc API dev để kiểm tra đúng dữ liệu Hero/sản phẩm đang dùng; có thể đặt `NEXT_PUBLIC_API_URL_LOCAL=http://localhost:3301` khi cần quay về backend local.
- Kiểm tra local bằng dữ liệu Hero/sản phẩm từ dev: ảnh chai thật hiển thị cân đối, không bị cắt ở desktop 1280×720 và mobile 390×844; console không có lỗi.
- Frontend production build và type-check đều đạt; build vẫn ghi cảnh báo sitemap đã có do thiếu API URL tuyệt đối trong môi trường build local.
- Môi trường bàn giao: dev; production chưa thay đổi và đang chờ người dùng duyệt bản dev.

## Tăng kích thước chai sữa trong Hero — 2026-07-14

- Tăng nhẹ khung hiển thị chai sữa active trong Hero Product Scrollytelling trên desktop, tablet và mobile để hình ảnh cân đối hơn với phần nội dung.
- Giữ nguyên vị trí, hiệu ứng chuyển sản phẩm và tỷ lệ `object-fit: contain` để ảnh không bị méo hoặc cắt.
- Kiểm tra local: frontend type-check và production build đạt; Hero hiển thị gọn, không tràn khung ở desktop 1280×720 và mobile 390×844.
- Môi trường bàn giao: dev; production chưa thay đổi và đang chờ người dùng duyệt bản dev.

## Nâng giới hạn upload ảnh lên 10 MB — 2026-07-14

- Cấu hình Nginx cho phép request upload tối đa 10 MB trên domain dev.
- Khắc phục việc ảnh WebP khoảng 3,2 MB bị Nginx từ chối với HTTP 413 trước khi tới backend.
- Đã kiểm tra cú pháp Nginx local, triển khai commit `28f7221` lên dev và reload Nginx thành công.
- Request kiểm thử khoảng 1,4 MB qua domain dev đã tới backend (HTTP 400 do cố ý không gửi trường `file`) thay vì bị Nginx chặn HTTP 413.
- Môi trường hiện tại: dev; production chưa thay đổi và đang chờ người dùng duyệt.

## Triển khai toàn bộ thay đổi lên dev — 2026-07-14

- Đã triển khai toàn bộ source frontend, backend và cấu hình Docker dev hiện có bằng commit `1e40912`.
- Frontend dev có Hero Product Scrollytelling, phần chai sữa sticky 3 nhịp, màu/ảnh Hero quản lý từ Admin và các chỉnh sửa giao diện liên quan.
- Backend dev có các trường màu Hero mới và tiếp tục dùng dữ liệu/volume dev hiện hữu.
- Kiểm tra trước triển khai: production build frontend và backend đều đạt; frontend type-check đạt.
- Kiểm tra sau triển khai: 5 dịch vụ dev đều hoạt động, tunnel Cloudflare kết nối đủ 4 phiên, API sản phẩm trả dữ liệu và `https://dev.suahatnhalam.xyz/#chon-nhip` hiển thị đúng code mới qua đủ hai nhịp đầu khi cuộn.
- Môi trường hiện tại: dev. Production chưa thay đổi và đang chờ người dùng duyệt bản dev.
- Ghi chú: `backend/.env.dev` chỉ được dùng cục bộ cho container dev và không đưa vào Git; GA ID và Google Site Verification của dev hiện chưa được cấu hình.

## Chai sữa sticky theo 3 nhịp — 2026-07-14

- Nâng cấp section `#chon-nhip` thành một timeline sticky liên tục: chai đi lên khi vào section, lướt nhẹ qua trái/phải theo ba nhịp và hạ xuống khi thoát section.
- Crossfade ba lớp sản phẩm tại cùng một vị trí, đồng bộ màu nền, quầng sáng, hạt trang trí, số thứ tự và nội dung theo tiến độ cuộn.
- Dùng ảnh sản phẩm thật từ CMS khi có dữ liệu; tự rơi về chai minh họa CSS khi local không kết nối được API.
- Tối ưu mobile: rút ngắn chiều dài section, giữ nội dung phía trên và chai sticky trong vùng thấp của màn hình, ẩn particle để tránh rối.
- Kiểm tra local: `npm run type-check` đạt; kiểm tra trực tiếp desktop qua đủ 3 nhịp và mobile 390x844 đạt; console không có lỗi runtime từ section.
- Chỉ cập nhật local; dev và production chưa thay đổi.

## Hero Product Scrollytelling Carousel — 2026-07-14

- Thay Hero đầu trang bằng carousel scrollytelling toàn màn hình: chai active ở giữa, chai trước/sau thu nhỏ, mờ và trượt ngang khi cuộn.
- Đồng bộ tiêu đề, mô tả, màu nền, màu chữ, màu điểm nhấn và ảnh desktop/mobile theo từng Hero đang active trong Admin.
- Thêm nút Previous/Next, thanh tiến độ có thể bấm và cuộn mượt đến đúng sản phẩm; hỗ trợ `prefers-reduced-motion`.
- Khi local chưa có dữ liệu Hero, tự hiển thị 5 vị mẫu bằng chai CSS để có thể xem và kiểm tra hiệu ứng ngay.
- Tách phần trình bày mới sang `frontend/components/sections/ProductStoryHero.tsx`; các section còn lại trên trang chủ giữ nguyên.
- Chuyển CSS animation của Footer sang stylesheet global để loại bỏ lỗi hydration làm Hero chớp sai bố cục lúc tải trang.
- Kiểm tra local: frontend type-check và production build đạt; Hero desktop/mobile, chuyển sản phẩm, đổi màu và nút điều hướng hoạt động; console không còn lỗi hydration.
- Chỉ cập nhật local; dev và production chưa thay đổi.

## Hero đầu trang lấy ảnh và màu từ Admin — 2026-07-14

- Kết nối đúng hero “Không phải một ngày bình thường” với dữ liệu Hero Section trong admin.
- Mỗi mục hero có thể chỉnh ảnh desktop, ảnh mobile, tiêu đề, mô tả, màu nền, màu điểm nhấn và màu chữ.
- Khi có nhiều mục đang kích hoạt, cuộn trong hero sẽ đổi ảnh và bảng màu; một mục thì hero giữ chiều cao bình thường.
- Bổ sung hai trường `backgroundColor` và `accentColor` cho API/database hero image.
- Chỉ cập nhật và kiểm tra local; dev và production chưa thay đổi.

## Hero chai sữa đổi màu theo sản phẩm — 2026-07-14

- Nâng cấp vùng scrollytelling trên trang chủ: khi cuộn sang sản phẩm tiếp theo, ảnh chai, màu nền và quầng sáng đổi đồng bộ theo từng bảng màu.
- Bổ sung bảng màu riêng cho 6 sản phẩm đầu; hero dùng chai minh họa CSS để luôn có đúng hình chai và đổi đồng bộ màu nắp, nhãn, phần sữa cùng tên sản phẩm từ CMS.
- Hiển thị hiệu ứng chai ở chế độ nền nhẹ trên mobile và đầy đủ ở desktop.
- Chỉ cập nhật local; dev và production không thay đổi.

## Đồng bộ trang chủ local với dev — 2026-07-13

- Đã khôi phục chính xác `frontend/app/page.tsx` và component trang chủ theo frontend dev đang chạy.
- Đã xóa các file giao diện thử nghiệm không còn được sử dụng.
- Đã đối chiếu checksum source local với container `ecommerce-frontend-dev`.
- Chỉ cập nhật local; dev và production không thay đổi.
