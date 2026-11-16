# 🚀 Hướng Dẫn Triển Khai Ứng Dụng Lên Render (Render.com)

Dự án này là hệ thống đăng ký học phần viết bằng **Python Flask** và sử dụng cơ sở dữ liệu **Microsoft SQL Server (MSSQL)**.

---

## 📌 Lưu Ý Quan Trọng Về Cơ Sở Dữ Liệu Trên Render
* **Render** là nền tảng Cloud chỉ cung cấp CSDL miễn phí là PostgreSQL và Redis, **không có Microsoft SQL Server**.
* Ứng dụng này sử dụng các tính năng đặc thù của T-SQL (Stored Procedures, Transactions, Row locks...), do đó CSDL **bắt buộc phải là Microsoft SQL Server**.
* Container miễn phí trên Render chỉ có **512MB RAM** (không đủ để chạy image SQL Server vốn đòi hỏi tối thiểu ~2GB RAM).

👉 **Giải pháp CSDL khi chạy trên Render:**
1. **Khuyên dùng (Miễn phí):** Dùng **Azure SQL Database Free Tier** (Microsoft cho phép tạo 1 CSDL SQL Server miễn phí 32GB vĩnh viễn với 100.000 vCore-seconds/tháng).
2. **Dùng VPS / Server riêng:** Cài đặt SQL Server trên VPS (AWS, GCP, DigitalOcean, Hetzner...).
3. **Tunnel từ máy cá nhân (Dành để demo/test nhanh):** Dùng **Ngrok** (`ngrok tcp 1433`) hoặc **Cloudflare Tunnel** trỏ cổng 1433 của máy tính ra ngoài internet để Render kết nối tới.

---

## 🛠️ Các Thành Phần Đã Được Tối Ưu Hóa Sẵn Trong Mã Nguồn

1. **`Dockerfile` (ở thư mục gốc):**
   - Đã cài đặt sẵn **ODBC Driver 18 for SQL Server** trên nền Debian.
   - Sử dụng **Gunicorn** làm WSGI Production Server.
   - Tự động bắt biến môi trường `$PORT` do Render cấp phát.
2. **`render.yaml`:**
   - File cấu hình Blueprint cho Render tự động nhận diện thông số deploy.
3. **`app.py`:**
   - Hỗ trợ endpoint `/health` để Render kiểm tra trạng thái hoạt động (Health check).
   - Tự động đồng bộ tài khoản mẫu và kiểm tra kết nối CSDL ngay khi khởi động.
4. **`config.py`:**
   - Tự động nhận diện môi trường Linux/Docker trên Render để chuyển sang SQL Authentication (`DB_TRUSTED_CONNECTION=no`).

---

## 📋 Các Bước Triển Khai Chi Tiết

### Bước 1: Đẩy mã nguồn mới nhất lên GitHub
Mở Terminal tại thư mục dự án và chạy các lệnh:
```bash
git add .
git commit -m "Configure Docker, Gunicorn, and Render deployment settings"
git push origin main
```

---

### Bước 2: Chuẩn bị CSDL SQL Server & Chạy script
1. Đăng nhập vào CSDL SQL Server của bạn (trên Azure SQL hoặc VPS).
2. Mở file [init_database.sql](file:///c:/vs/index.html/gaubong/init_database.sql) và chạy toàn bộ script để tạo các bảng, quan hệ, Stored Procedures và dữ liệu mẫu.
   *(Lưu ý: Nếu dùng Azure SQL, bỏ qua các dòng `CREATE DATABASE CourseRegistrationDB` và `USE ...` vì Azure SQL tạo sẵn database từ giao diện portal).*

---

### Bước 3: Tạo Web Service trên Render

1. Đăng nhập vào [https://dashboard.render.com](https://dashboard.render.com).
2. Chọn **New +** -> **Web Service**.
3. Chọn **Build and deploy from a Git repository** -> Chọn kho mã nguồn GitHub của bạn (`Tied13/gaubong`).
4. Điền các thông tin:
   - **Name:** `gaubong-course-registration` (hoặc tên tuỳ ý).
   - **Region:** `Singapore` (hoặc khu vực gần bạn nhất).
   - **Language:** Chọn **Docker** (Render sẽ tự động dùng file `Dockerfile` ở thư mục gốc).
   - **Instance Type:** Chọn **Free** (Miễn phí).

---

### Bước 4: Cấu hình Biến Môi Trường (Environment Variables)

Tại mục **Environment Variables** trên Render, thêm các biến sau:

| Tên biến (Key) | Giá trị (Value) | Ghi chú |
| :--- | :--- | :--- |
| `DB_SERVER` | *Địa chỉ host SQL Server* | Ví dụ: `myserver.database.windows.net` hoặc IP VPS |
| `DB_DATABASE` | `CourseRegistrationDB` | Tên CSDL đã tạo |
| `DB_USER` | `sa` (hoặc tên user CSDL) | Tài khoản kết nối SQL Server |
| `DB_PASSWORD` | *Mật khẩu SQL của bạn* | Mật khẩu tài khoản CSDL |
| `DB_TRUSTED_CONNECTION` | `no` | Bắt buộc là `no` trên Linux |
| `DB_DRIVER` | `ODBC Driver 18 for SQL Server` | Driver đã được cài trong Dockerfile |
| `SECRET_KEY` | *(Tạo chuỗi ngẫu nhiên)* | Dùng để bảo mật Session Flask |
| `PYTHONUNBUFFERED` | `1` | Hiển thị log Flask/Gunicorn ngay lập tức |

---

### Bước 5: Triển khai và Kiểm tra

1. Bấm **Create Web Service**.
2. Render sẽ tiến hành build Docker image:
   - Kéo base image Python 3.11.
   - Cài đặt `msodbcsql18` và `unixodbc`.
   - Cài đặt các thư viện trong `requirements.txt`.
   - Khởi động ứng dụng bằng `gunicorn`.
3. Khi thấy dòng chữ **`Your service is live 🎉`**, bạn có thể truy cập trang web qua đường dẫn:
   `https://<tên-ứng-dụng>.onrender.com`
4. Đăng nhập thử với các tài khoản mặc định (mật khẩu mặc định: `123456`):
   - **Admin:** `admin`
   - **Giảng viên:** `GV001`
   - **Sinh viên:** `SV001`
