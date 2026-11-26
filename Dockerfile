# ==============================================================================
# DOCKERFILE CHO BACKEND NODEJS AIRBNB (EXPRESS + PRISMA ORM)
# ==============================================================================

# 1. Base Image: Dùng Node.js 20 bản Alpine Linux
# - Alpine chỉ nặng ~5MB (so với ~300MB của bản thông thường), tối ưu tốc độ tải và bảo mật
FROM node:22-alpine

# 2. Cài đặt thêm OpenSSL
# - Alpine là bản tối giản nên mặc định thiếu thư viện libssl, trong khi Prisma ORM bắt buộc cần OpenSSL để chạy engine
RUN apk add --no-cache openssl

# 3. Thiết lập thư mục làm việc bên trong container
WORKDIR /app

# 4. Kỹ thuật DOCKER LAYER CACHING:
# - Copy package.json và thư mục prisma trước. Nếu mã nguồn trong src/ thay đổi mà dependencies không đổi,
#   Docker sẽ tái sử dụng cache, không cần tải lại thư viện npm!
COPY package*.json ./
COPY prisma ./prisma/

# 5. Cài đặt toàn bộ thư viện npm và sinh Prisma Client cho môi trường Linux
RUN npm install
RUN npx prisma generate

# 6. Copy toàn bộ mã nguồn còn lại của dự án vào container (nhờ có .dockerignore nên node_modules trên Windows bị loại trừ)
COPY . .

# 7. Khai báo cổng 3069 để container lắng nghe
EXPOSE 3069

# 8. Lệnh chạy ứng dụng khi container khởi động
CMD ["node", "server.js"]
