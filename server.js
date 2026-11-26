import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { PORT } from "./src/common/constants/app.constants.js";

// 1. Import Swagger UI Documentation
import { initSwagger } from "./src/common/swagger/init.swagger.js";

// 2. Import Middleware xử lý lỗi & Exception
import { NotFoundException } from "./src/common/helpers/error.helpers.js";
import { handleError } from "./src/common/middleware/handle-error.middleware.js";
import { rootRouter } from "./src/router/root.router.js";

import helmet from "helmet";

const app = express();

// 👉 2. Kích hoạt Helmet (cấu hình contentSecurityPolicy: false để không chặn giao diện Swagger UI)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Để xem ảnh upload (static folder)
app.use("/public", express.static("public"));

// Route mặc định
app.get("/", (req, res) => {
  res.send(
    "🚀 Server Capstone Airbnb Enterprise đang chạy mượt mà! Truy cập /swagger để xem tài liệu API.",
  );
});

// 📖 Khởi tạo Swagger UI tại /swagger
initSwagger(app);

// Toàn bộ API nghiệp vụ
app.use("/api", rootRouter);

// Route test thử bắt lỗi (để bạn xem nó hoạt động thế nào)
app.get("/test-error", (req, res) => {
  throw new NotFoundException("Đường dẫn này không tồn tại!");
});

// Bắt 404 cho các route không tồn tại
app.use((req, res) => {
  throw new NotFoundException(
    `Không tìm thấy endpoint ${req.method} ${req.originalUrl}`,
  );
});

// ⚠️ ĐẶT Ở CUỐI CÙNG: Bắt toàn bộ lỗi của hệ thống
app.use(handleError);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
  console.log(`Swagger Docs available at http://localhost:${PORT}/swagger`);
});

export default app;
