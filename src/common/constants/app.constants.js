import "dotenv/config";

// Cổng chạy server
export const PORT = process.env.PORT || 3069;

// Database MySQL (có fallback mặc định khi chạy trong môi trường CI/CD)
export const DATABASE_URL =
  process.env.DATABASE_URL ||
  "mysql://root:root@localhost:3307/database_airBNB";

// Redis Cache & Rate Limit
export const REDIS_HOST = process.env.REDIS_HOST || "127.0.0.1";
export const REDIS_PORT = Number(process.env.REDIS_PORT) || 6379;

// Elasticsearch
export const ELASTICSEARCH_NODE =
  process.env.ELASTICSEARCH_NODE || "http://127.0.0.1:9200";

// JWT Secret Key & Thời hạn
export const ACCESS_TOKEN_SECRET =
  process.env.ACCESS_TOKEN_SECRET || "airbnb_super_access_token_secret_key_2026";
export const ACCESS_TOKEN_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES || "15m";
export const REFRESH_TOKEN_SECRET =
  process.env.REFRESH_TOKEN_SECRET || "airbnb_super_refresh_token_secret_key_2026";
export const REFRESH_TOKEN_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES || "7d";

// Vai trò phân quyền
export const ROLE = {
  ADMIN: "ADMIN",
  USER: "USER",
};
