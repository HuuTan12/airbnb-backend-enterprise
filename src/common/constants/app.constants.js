import "dotenv/config";

// Cổng chạy server
export const PORT = process.env.PORT || 3069;

// Database MySQL
export const DATABASE_URL = process.env.DATABASE_URL;

// Redis Cache & Rate Limit
export const REDIS_HOST = process.env.REDIS_HOST || "127.0.0.1";
export const REDIS_PORT = Number(process.env.REDIS_PORT) || 6379;

// Elasticsearch
export const ELASTICSEARCH_NODE = process.env.ELASTICSEARCH_NODE || "http://127.0.0.1:9200";

// JWT Secret Key & Thời hạn
export const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
export const ACCESS_TOKEN_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES || "15m";
export const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
export const REFRESH_TOKEN_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES || "7d";

// Vai trò phân quyền
export const ROLE = {
  ADMIN: "ADMIN",
  USER: "USER",
};