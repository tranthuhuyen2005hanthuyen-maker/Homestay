# HomeStay — Hệ thống thông tin đặt phòng khách sạn / homestay

Ứng dụng web full-stack phục vụ đề tài **"Hệ thống thông tin đặt phòng khách sạn/homestay"** (Thương hiệu hiển thị: **HomeStay**) — Báo cáo chuyên đề tốt nghiệp HTTT, Khoa CNTT, Trường ĐH Sư phạm Hà Nội (Nhóm 13: Bế Thị Đoan & Trần Thu Huyền).

---

## 1. Kiến trúc & Công nghệ sử dụng

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + React Router DOM v7 + Recharts + Lucide Icons + jsPDF (build ra `dist/` để Apache/PHP phục vụ trực tiếp).
- **Backend chính (PHP + MySQL thuần, không cần Composer)**:
  - **PHP 8.1+** (`PDO_MYSQL`, `openssl`, `mbstring`, `fileinfo`, `zip`) tại thư mục `php/` với Front Controller `php/index.php`, router `router.php` (cho `php -S`) và `.htaccess` + `index.php` (cho Apache/XAMPP/Laragon).
  - Bao gồm đầy đủ: JWT HS256 thuần PHP, RBAC (`Customer`, `Host`, `Admin`), bảo vệ CSRF Origin, **VietQR NAPAS 247 + QR SVG thuần PHP**, xuất báo cáo **Excel `.xlsx` thuần PHP**, gửi Gmail SMTP socket SSL/STARTTLS, kiểm tra MIME upload ảnh an toàn, và khóa giao dịch chống trùng phòng `SELECT ... FOR UPDATE` trên MySQL InnoDB.
- **Cơ sở dữ liệu MySQL 8.0**:
  - `database/schema.sql`: Chuẩn 3NF đầy đủ (21 bảng, khóa ngoại, chỉ mục hiệu năng, `CHECK`, trigger cập nhật số lượng phòng, múi giờ chuẩn UTC `+00:00`).
  - `database/seed.sql`: Dữ liệu mẫu đầy đủ toàn quốc (tài khoản demo, cơ sở lưu trú, phòng toàn tỉnh/thành, giá & lịch phòng 60 ngày, đơn đặt phòng, hóa đơn, thanh toán, đánh giá, thông báo).
  - *(Lưu ý: Thư mục `server/` + `server.ts` dùng Node.js/SQLite được giữ lại phục vụ chế độ preview trên AI Studio khi môi trường không có sẵn MySQL/PHP).*
- **Bảo mật & Tối ưu**: Băm mật khẩu (`password_verify`/`bcryptjs`) và OTP, bảo vệ CSRF origin, làm sạch đầu vào XSS, không lưu số thẻ ngân hàng/CVV (PCI-DSS), `AuditLog`, và xử lý thời gian thanh toán thống nhất UTC.

---

## 2. Cấu trúc thư mục

```text
├── database/
│   ├── schema.sql              # DDL MySQL 8.0 chuẩn 3NF (21 bảng + Index + Trigger)
│   └── seed.sql                # Dữ liệu mẫu đầy đủ cho MySQL 8.0
├── php/
│   ├── config.php              # Đọc .env, thiết lập múi giờ UTC & thông số MySQL
│   ├── db.php                  # Kết nối PDO MySQL + withTransaction()
│   ├── index.php               # Front controller /api/*
│   ├── lib/                    # helpers.php, jwt_auth.php, vietqr_qr.php, xlsx.php, integrations.php, lifecycle.php
│   └── routes/                 # 7 module API: auth, rooms, bookings, payments, reviews, host, admin
├── router.php                  # Router chạy trực tiếp bằng: php -S localhost:3000 router.php
├── index.php                   # Entrypoint gốc cho Apache / XAMPP / Laragon
├── .htaccess                   # Rewrite API/SPA và chặn truy cập file nhạy cảm trên Apache
├── src/                        # Mã nguồn React + TypeScript (build ra dist/)
├── scripts/                    # backup.mjs, restore.mjs, export-mysql-seed.ts
├── tests/                      # Unit test & Integration test (npm test)
└── .env.example                # Mẫu biến môi trường (copy sang .env)
```

---

## 3. Tài khoản demo (Mật khẩu thô)

| Vai trò | Họ tên | Email | Mật khẩu | Điều hướng sau đăng nhập |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Quản trị viên Hệ thống | `admin@homestay.vn` | `Admin@123` | `/admin/dashboard` |
| **Host 1** | Trần Văn Hùng | `hung.host@homestay.vn` | `Host@123` | `/host/reports` |
| **Host 2** | Vũ Thị Mai | `mai.host@homestay.vn` | `Host@123` | `/host/reports` |
| **Customer 1** | Nguyễn Minh Anh | `minhanh@gmail.com` | `Customer@123` | `/` |
| **Customer 2** | Trần Hà | `ha.pham@gmail.com` | `Customer@123` | `/` |
| **Customer 3** | Lê Quốc Bảo | `bao.le@gmail.com` | `Customer@123` | `/` |

---

## 4. Hướng dẫn cài đặt & chạy trực tiếp bằng PHP + MySQL

### Cách 1: Chạy trực tiếp bằng VS Code Terminal (`php -S`) + MySQL (XAMPP/Laragon/MySQL Server)

1. **Khởi động MySQL** (trong XAMPP Control Panel bật **MySQL**, hoặc mở Laragon / MySQL Server).
2. **Tạo CSDL và nạp dữ liệu** (chọn một trong hai cách):
   - **Qua phpMyAdmin** (`http://localhost/phpmyadmin`): tạo database `homestay_db` (`utf8mb4_unicode_ci`) → Import lần lượt `database/schema.sql` rồi `database/seed.sql`.
   - **Hoặc qua dòng lệnh MySQL**:
     ```bash
     mysql -u root -e "CREATE DATABASE IF NOT EXISTS homestay_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
     mysql -u root homestay_db < database/schema.sql
     mysql -u root homestay_db < database/seed.sql
     ```
3. **Cấu hình `.env`**:
   ```bash
   cp .env.example .env
   ```
   Kiểm tra lại `MYSQL_HOST=127.0.0.1`, `MYSQL_PORT=3306`, `MYSQL_DATABASE=homestay_db`, `MYSQL_USER=root`, `MYSQL_PASSWORD=` (điền mật khẩu MySQL nếu có).
4. **Build giao diện React** (nếu chưa có thư mục `dist/` hoặc vừa chỉnh sửa `src/`):
   ```bash
   npm install
   npm run build
   ```
5. **Khởi chạy máy chủ PHP trực tiếp**:
   ```bash
   php -S localhost:3000 router.php
   ```
   Mở trình duyệt tại **`http://localhost:3000`** để sử dụng ứng dụng chạy 100% trên PHP + MySQL.

### Cách 2: Chạy trực tiếp qua Apache (XAMPP / Laragon)

1. Thực hiện bước 1–4 ở trên để nạp MySQL (`database/schema.sql` + `database/seed.sql`), tạo `.env` và build `dist/`.
2. Đặt thư mục dự án vào `htdocs` (XAMPP) hoặc `www` (Laragon) và trỏ VirtualHost (DocumentRoot) vào gốc thư mục dự án (hoặc bật `mod_rewrite` để `.htaccess` xử lý `/api/*` → `php/index.php` và SPA fallback → `index.php`).
3. Đảm bảo PHP đã bật các extension: `pdo_mysql`, `openssl`, `mbstring`, `fileinfo`, `zip` (trong `php.ini`).

### Chạy kiểm thử logic & dev Node.js (tuỳ chọn)

```bash
npm run dev     # Chạy preview Node.js + SQLite trên cổng 3000
npm test        # Chạy bộ unit & integration test (tests/*.test.ts)
npm run lint    # Kiểm tra kiểu TypeScript
```

---

## 5. Tài liệu API chính & Bảng đối chiếu UC01–UC18 ↔ D-1..D-21 ↔ API

| UC | Tên ca sử dụng | Màn hình mẫu | Route Frontend | Endpoint API |
| :--- | :--- | :--- | :--- | :--- |
| **UC01** | Đăng ký tài khoản + OTP | **D-2** Đăng ký + OTP | `/register` | `POST /api/auth/register`, `/verify-otp`, `/resend-otp` |
| **UC02** | Đăng nhập / Quên mật khẩu / Đăng xuất | **D-3** Đăng nhập | `/login` | `POST /api/auth/login`, `/logout`, `/forgot-password`, `/reset-password` |
| **UC03** | Quản lý thông tin cá nhân & Đổi mật khẩu | **D-10** Hồ sơ cá nhân | `/profile` | `GET /api/auth/me`, `PUT /api/auth/profile`, `/change-password` |
| **UC04** | Đặt phòng (chống double booking) | **D-6** Trang đặt phòng | `/booking/confirm/:roomId` | `POST /api/bookings` |
| **UC05** | Tìm kiếm & lọc phòng | **D-1** Trang chủ, **D-4** Danh sách phòng | `/`, `/rooms` | `GET /api/rooms`, `GET /api/amenities` |
| **UC06** | Xem chi tiết phòng | **D-5** Chi tiết phòng | `/rooms/:id` | `GET /api/rooms/:id`, `POST /api/favorites/:roomId` |
| **UC07** | Thanh toán đặt phòng (Sandbox PCI-DSS) | **D-7** Trang thanh toán | `/payment/:bookingId`, `/payment-gateway` | `POST /api/payments/create`, `/callback`, `GET /api/payments/session/:txn` |
| **UC08** | Lịch sử đặt phòng & Hủy đơn | **D-8** Lịch sử đặt phòng | `/bookings/history` | `GET /api/bookings/my`, `POST /api/bookings/:id/cancel` |
| **UC09** | Đánh giá kỳ nghỉ (1–5 sao, ảnh) | **D-9** Đánh giá kỳ nghỉ | `/reviews/new/:bookingId` | `POST /api/reviews/upload`, `POST /api/reviews` |
| **UC10** | Gửi thông báo xác nhận (Email/SMS) | **D-20** Gửi thông báo | `/admin/notifications` | `GET /api/admin/notifications`, `POST /api/admin/notifications/send` |
| **UC11** | Quản lý tài khoản (Khóa/Mở/Xóa) | **D-18** Quản lý tài khoản | `/admin/accounts` | `GET /api/admin/users`, `PATCH .../toggle-lock`, `DELETE .../users/:id` |
| **UC12** | Kiểm duyệt bài đăng phòng | **D-19** Kiểm duyệt bài đăng | `/admin/moderation` | `GET /api/admin/moderation`, `POST .../approve`, `POST .../reject` |
| **UC13** | Báo cáo & thống kê (Host / Admin) | **D-11** Host, **D-17** Admin | `/host/reports`, `/admin/dashboard` | `GET /api/host/reports`, `GET /api/admin/dashboard` (`?export=xlsx`) |
| **UC14** | Quản lý bài đăng, cơ sở & phòng | **D-12**, **D-13** Bài đăng | `/host/listings`, `/host/listings/new` | `GET/POST/PUT/DELETE /api/host/listings`, `/properties`, `/rooms` |
| **UC15, UC16** | Quản lý & xử lý đơn đặt phòng | **D-15** Đơn đặt phòng | `/host/bookings`, `/admin/bookings` | `GET /api/host/bookings`, `POST .../accept`, `.../reject`, `.../complete` |
| **UC17** | Quản lý giá & lịch phòng theo ngày | **D-14** Giá & lịch phòng | `/host/calendar` | `GET /api/host/calendar`, `PUT /api/host/calendar` |
| **UC18** | Phản hồi Host & Ẩn đánh giá vi phạm | **D-16** Host, **D-21** Admin | `/host/reviews`, `/admin/reviews` | `POST /api/host/reviews/:id/reply`, `PATCH /api/admin/reviews/:id/visibility` |
| **Mở rộng** | Danh mục tiện nghi & Giám sát GD | Mở rộng ngoài 18 UC | `/admin/amenities` | `POST/DELETE /api/admin/amenities`, `GET /api/admin/transactions` |

---

## 6. Ghi chú giả định triển khai

1. **Cơ sở dữ liệu thực thi**: Container thực thi sử dụng SQLite (`better-sqlite3`) với cấu trúc bảng/cột/ràng buộc tương đương 100% thiết kế MySQL tại `database/schema.sql` để ứng dụng chạy ngay bằng `npm run dev` mà không phụ thuộc máy chủ MySQL bên ngoài.
2. **Gửi Gmail thật qua Nodemailer SMTP & Mã OTP Sandbox**:
   - Khi triển khai lên Web Server, chỉ cần điền `SMTP_USER` (địa chỉ Gmail) và `SMTP_PASS` (Google **App Password** 16 ký tự) vào `.env` (kèm `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`). Hệ thống sẽ tự động gửi email OTP, khôi phục mật khẩu và thông báo đặt phòng thật tới hộp thư Gmail người dùng và ẩn `devOtp` trên giao diện.
   - Khi chưa cấu hình `SMTP_USER`/`SMTP_PASS`, hệ thống chạy ở chế độ Sandbox và hiển thị `devOtp` để kiểm thử nhanh.
   - Tài khoản hỗ trợ đăng nhập và khôi phục mật khẩu bằng **cả Email lẫn Số điện thoại** (`0933112233` hoặc `minhanh@gmail.com`).
3. **Thao tác demo "Đánh dấu hoàn thành"**: Bổ sung nút `"Đánh dấu hoàn thành"` cho Host/Admin trên các đơn `DaXacNhan` để kiểm thử trọn vẹn luồng đánh giá UC09 mà không phải chờ qua ngày trả phòng thực tế.
4. **Hạn hủy đơn mặc định**: Khách hàng được hủy đơn ở trạng thái `ChoXacNhan` hoặc `DaXacNhan` trước thời điểm nhận phòng (`14:00` ngày `NgayNhanPhong`).
