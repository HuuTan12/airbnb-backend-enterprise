# 🏨 AIRBNB BACKEND ENTERPRISE API SYSTEM

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22_LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-7.x-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/Redis-7.x-DC382D?style=for-the-badge&logo=redis&logoColor=white" />
  <img src="https://img.shields.io/badge/Elasticsearch-9.5-005571?style=for-the-badge&logo=elasticsearch&logoColor=white" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
  <img src="https://img.shields.io/badge/Testing-Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" />
</p>

---

## 📌 GIỚI THIỆU DỰ ÁN (PROJECT OVERVIEW)

Dự án **Airbnb Backend Enterprise API** được thiết kế và xây dựng theo chuẩn kiến trúc dịch vụ doanh nghiệp (Enterprise Architecture). Hệ thống không chỉ cung cấp đầy đủ các nghiệp vụ đặt phòng nghỉ dưỡng mà còn tích hợp các giải pháp công nghệ cao cấp nhằm giải quyết các bài toán thực tế: **Tối ưu tốc độ phản hồi bằng Redis Cache**, **Tìm kiếm thông minh chấp nhận lỗi chính tả với Elasticsearch**, **Bảo vệ hệ thống chống DDoS/Brute-force bằng Distributed Rate Limiting**, và **Container hóa toàn bộ hệ sinh thái với Docker Compose**.

---

## 🏛️ KIẾN TRÚC HỆ THỐNG (SYSTEM ARCHITECTURE)

```mermaid
flowchart TD
    Client(["🌐 Client / Web / Mobile App / Swagger UI"])

    subgraph SecurityLayer ["🛡️ Lớp Bảo Mật & Điều Phối (Security & Gateway)"]
        Helmet["Helmet (HTTP Security Headers)"]
        Cors["CORS Policy"]
        RateLimiter["Distributed Rate Limiter (Redis-backed)"]
        AuthMiddleware["JWT Verification & Redis Blacklist Check"]
    end

    subgraph AppLayer ["🚀 Lớp Xử Lý Ứng Dụng (Node.js Express Backend)"]
        Router["Express Routers (35+ Endpoints)"]
        Validation["Zod Request Schema Validation"]
        Controller["Controllers (Request/Response Mapping)"]
        Service["Services (Business Logic Layer)"]
        ErrorHandler["Global Error Handler & Custom Exceptions"]
    end

    subgraph InfraLayer ["💾 Lớp Hạ Tầng Dữ Liệu (Data Infrastructure)"]
        RedisCluster[("⚡ Redis 7\n• Cache-Aside (TTL 3600s)\n• Token Revocation Blacklist\n• Distributed Rate Limit Counters")]
        ESCluster[("🔎 Elasticsearch 9.5\n• Full-Text Fuzzy Search\n• Typo Tolerance Index")]
        MySQLDB[("🗄️ MySQL 8.0 (ACID Compliant)\n• Prisma ORM 7\n• Relational Tables & Foreign Keys")]
    end

    Client --> Helmet --> Cors --> RateLimiter --> AuthMiddleware
    AuthMiddleware --> Router --> Validation --> Controller --> Service
    Service -. Lỗi ngoại lệ .-> ErrorHandler

    Service <-->|Sub-2ms Cache Hit/Miss| RedisCluster
    Service <-->|Fuzzy Match Query| ESCluster
    Service <-->|Read / Write Transactions| MySQLDB
```

---

## 💎 CÁC ĐIỂM SÁNG KỸ THUẬT NỔI BẬT (ENTERPRISE HIGHLIGHTS)

### 1. ⚡ Tăng tốc truy vấn với Redis Cache-Aside Pattern
* Áp dụng chiến lược **Cache-Aside (Lazy Loading)** cho danh sách Vị trí (`vi-tri:list`) và Phòng thuê (`phong:list`).
* **Hiệu năng thực tế:** Giảm thời gian phản hồi từ ~15ms (MySQL) xuống **dưới 1ms (Redis Cache HIT)**, giảm 90% tải truy vấn vào database chính.
* Cơ chế tự động giải phóng cache (Cache Invalidation) khi có thao tác Thêm / Sửa / Xóa.

### 2. 🔍 Tìm kiếm mờ thông minh (Elasticsearch Fuzzy Search)
* Tích hợp cụm **Elasticsearch 9.5.3** để đánh chỉ mục phòng thuê (`airbnb_phong`).
* Thuật toán **Fuzzy Query (Levenshtein Distance)** cho phép người dùng gõ sai chính tả (ví dụ: gõ *"penhouse"* vẫn tìm thấy *"Penthouse Sài Gòn"*).

### 3. 🛡️ Chống Brute-Force & DDoS bằng Distributed Rate Limiting
* Sử dụng `rate-limit-redis` lưu trữ bộ đếm IP tập trung trên Redis.
* Bảo vệ tuyệt đối các endpoint nhạy cảm (`POST /api/auth/login`, `POST /api/auth/register`) với giới hạn 10 requests / 15 phút.
* Đảm bảo tính nhất quán kể cả khi server được scale ngang thành nhiều container/cluster.

### 4. 🔐 Chiến lược Dual JWT & Token Blacklist
* **Access Token (15 phút)**: Ký bằng HMAC-SHA256, giảm thiểu rủi ro khi token bị lộ.
* **Refresh Token (7 ngày)**: Lưu trữ mã hóa và xoay vòng (Token Rotation) khi cấp mới.
* **Đăng xuất an toàn:** Đưa Access Token vào **Redis Blacklist** với thời gian TTL đúng bằng thời gian sống còn lại, chặn đứng token bị tái sử dụng.

### 5. 📅 Thuật toán kiểm tra trùng lịch đặt phòng (Overlap Detection)
* Ngăn chặn tình trạng Double-Booking bằng điều kiện logic toán học chính xác:
  $$\text{Tồn tại trùng lịch} \iff (\text{ngayDen} < \text{checkOut}) \land (\text{ngayDi} > \text{checkIn})$$
* Trả về mã lỗi chuẩn `409 Conflict` nếu phòng đã có khách đặt trong khoảng thời gian đó.

---

## 🛠️ CÔNG NGHỆ SỬ DỤNG (TECH STACK)

| Nhóm công nghệ | Danh sách công nghệ |
| :--- | :--- |
| **Backend Core** | Node.js (v22 LTS), Express.js (v5.x), ES Modules |
| **Database & ORM** | MySQL 8.0, Prisma ORM (v7.x) |
| **In-Memory Cache** | Redis 7 (Alpine Linux), ioredis |
| **Search Engine** | Elasticsearch 9.5.3, `@elastic/elasticsearch` |
| **DevOps & Container**| Docker, Docker Compose, Multi-stage Dockerfile |
| **Bảo mật & Validate** | Helmet, CORS, Zod Schema, Bcrypt.js, JsonWebToken |
| **Kiểm thử tự động** | Vitest, Supertest |
| **Tài liệu API** | Swagger UI (OpenAPI Specification) |
| **CI/CD** | GitHub Actions Workflow |

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY 1-CLICK VỚI DOCKER (QUICKSTART)

Toàn bộ hệ thống (API, MySQL, Redis, Elasticsearch) đã được đóng gói hoàn chỉnh. Chỉ cần máy tính có cài **Docker Desktop**:

### Bước 1: Clone mã nguồn
```bash
git clone https://github.com/<your-username>/airbnb-backend-enterprise.git
cd airbnb-backend-enterprise
```

### Bước 2: Khởi động toàn bộ hệ sinh thái (1 lệnh duy nhất)
```bash
docker compose up -d --build
```
> Docker sẽ tự động kéo các Image, build mã nguồn Node.js, khởi tạo mạng nội bộ và chạy 4 dịch vụ.

### Bước 3: Nạp dữ liệu mẫu (Seed Data)
```bash
npm run db:seed
```

### Bước 4: Trải nghiệm hệ thống
* 📖 **Tài liệu Swagger UI:** Truy cập [http://localhost:3069/swagger](http://localhost:3069/swagger)
* 🚀 **API Root:** [http://localhost:3069](http://localhost:3069)
* 👤 **Tài khoản quản trị mẫu:** `admin@gmail.com` / Mật khẩu: `123456`

---

## 🧪 KIỂM THỬ TỰ ĐỘNG (AUTOMATED TESTING)

Chạy bộ kiểm thử tự động với Vitest:

```bash
npm test
```

Kết quả kiểm thử:
```text
 ✓ tests/booking-conflict.test.js (3 tests) 35ms
   ✓ TC1: Phải chặn lại (400) nếu ngày đi trước hoặc bằng ngày đến
   ✓ TC2: Phải chặn lại (400) nếu ngày đến ở trong quá khứ
   ✓ TC3: Lấy danh sách phòng thuê phải thành công (200 OK - Cache HIT)

 Test Files  1 passed (1)
      Tests  3 passed (3)
```

---

## 📋 TỔNG HỢP CÁC ENDPOINT CHÍNH (API OVERVIEW)

| Module | Method | Endpoint | Mô tả | Quyền hạn |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Đăng ký tài khoản (Rate Limited) | Public |
| **Auth** | `POST` | `/api/auth/login` | Đăng nhập lấy JWT (Rate Limited) | Public |
| **Auth** | `POST` | `/api/auth/refresh-token` | Cấp mới Access Token | Public |
| **Auth** | `POST` | `/api/auth/logout` | Đăng xuất & thu hồi token vào Blacklist | Logged in |
| **Vị Trí** | `GET` | `/api/vi-tri` | Lấy danh sách vị trí (Cache-Aside Redis) | Public |
| **Vị Trí** | `POST` | `/api/vi-tri/upload-hinh-vitri` | Upload ảnh vị trí du lịch | Admin |
| **Phòng** | `GET` | `/api/phong-thue` | Lấy danh sách phòng (Redis Cached) | Public |
| **Phòng** | `GET` | `/api/phong-thue/search-elastic` | Tìm kiếm phòng mờ (Fuzzy Search) | Public |
| **Đặt Phòng** | `POST` | `/api/dat-phong` | Đặt phòng (Kiểm tra chống trùng lịch) | Logged in |
| **Đặt Phòng** | `GET` | `/api/dat-phong/lay-theo-nguoi-dung/:id` | Lịch sử đặt phòng cá nhân | Owner/Admin |
| **Bình Luận**| `POST` | `/api/binh-luan` | Đánh giá & bình luận phòng | Logged in |
| **Người Dùng**| `PUT` | `/api/users/:id` | Cập nhật hồ sơ cá nhân | Owner/Admin |
| **Người Dùng**| `POST` | `/api/users/upload-avatar` | Upload ảnh đại diện cá nhân | Logged in |

---

## 👨‍💻 TÁC GIẢ (AUTHOR)
* **Dự án:** Đồ án Tốt nghiệp Capstone Node.js - Khóa NodeJS 56 CyberSoft
* **Định hướng:** Backend / Fullstack Engineer
* **Giấy phép:** MIT License
