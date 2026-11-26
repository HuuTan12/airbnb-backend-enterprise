//prisma kiểm tra, bcrypt mã hóa,jwt tạo access refresh,redis lưu token

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  ACCESS_TOKEN_EXPIRES,
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_EXPIRES,
  REFRESH_TOKEN_SECRET,
  ROLE,
} from "../common/constants/app.constants.js";
import {
  BadRequestException,
  UnauthorizedException,
} from "../common/helpers/error.helpers.js";
import prisma from "../common/prisma/connect.prisma.js";
import redis from "../common/redis/connect.redis.js";

const SALT_ROUND = 10;
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 ngày cho redis

//tạo accesstoken
const generateAccessToken = (userId) => {
  const accessToken = jwt.sign({ id: userId }, ACCESS_TOKEN_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES,
  });

  const refreshToken = jwt.sign({ id: userId }, REFRESH_TOKEN_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES,
  });
  return {
    accessToken,
    refreshToken,
  };
};

export const authService = {
  //đăng kí tài khoản
  async register(body) {
    const { name, email, password, phone, birthday, gender } = body;
    const userExits = await prisma.nguoiDung.findUnique({
      where: {
        email,
      },
    });
    //kiểm tra email
    if (userExits) {
      throw new BadRequestException("Email đã được sử dụng");
    }
    //băm mật khẩu
    const hashPassword = await bcrypt.hash(password, SALT_ROUND);
    //tạo user mới
    const newUser = await prisma.nguoiDung.create({
      data: {
        name,
        email,
        password: hashPassword,
        phone,
        birthday,
        gender,
        role: ROLE.USER,
      },
    });
    return newUser;
  },

  //đăng nhập
  async login(body) {
    const { email, password } = body;

    //tìm user theo email kèm pass để so sánh
    const user = await prisma.nguoiDung.findUnique({
      where: {
        email,
      },
      omit: {
        password: false,
      },
    });
    const isPasswordValid =
      user && (await bcrypt.compare(password, user.password));
    if (!isPasswordValid) {
      throw new BadRequestException("Email hoặc mật khẩu không chính xác");
    }
    //tạo token mới
    const token = generateAccessToken(user.id);
    //lưu vào redis
    await redis.setex(
      `refresh_token:${user.id}`,
      REFRESH_TOKEN_TTL,
      token.refreshToken,
    );
    // Giấu mật khẩu trước khi trả về cho client
    const { password: _, ...userInfo } = user;
    return {
      user: userInfo,
      ...token,
    };
  },
  // 3. REFRESH TOKEN (Cấp mới Access Token khi hết hạn)
  async refreshToken(refreshToken) {
    if (!refreshToken) {
      throw new UnauthorizedException("Vui lòng cung cấp Refresh Token");
    }
    // Giải mã và kiểm tra hạn của Refresh Token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
    } catch (err) {
      throw new UnauthorizedException(
        "Refresh Token không hợp lệ hoặc đã hết hạn",
      );
    }
    // Kiểm tra xem token này có khớp với token đang lưu trong Redis không
    const savedToken = await redis.get(`refresh_token:${decoded.id}`);
    if (savedToken !== refreshToken) {
      throw new UnauthorizedException(
        "Refresh Token đã bị thu hồi hoặc không chính xác",
      );
    }
    // Tạo cặp token mới (Token Rotation - xoay vòng bảo mật)
    const newTokens = generateAccessToken(decoded.id);
    // Cập nhật Refresh Token mới vào Redis
    await redis.setex(
      `refresh_token:${decoded.id}`,
      REFRESH_TOKEN_TTL,
      newTokens.refreshToken,
    );
    return newTokens;
  },
  // 4. ĐĂNG XUẤT (Xóa Refresh Token & Đưa Access Token vào Blacklist Redis)
  async logout(userId, accessToken) {
    // 1. Xóa Refresh Token khỏi Redis
    await redis.del(`refresh_token:${userId}`);
    // 2. Đưa Access Token cũ vào Blacklist Redis (chặn không cho dùng lại trong 15 phút)
    if (accessToken) {
      await redis.setex(`blacklist:${accessToken}`, 15 * 60, "revoked");
    }
    return true;
  },
};
