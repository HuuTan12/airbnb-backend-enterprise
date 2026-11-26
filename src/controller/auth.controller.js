//hứng dữ liệu từ client -> chuyển dữ liệu qua service -> lấy kq từ service
import { responseSuccess } from "../common/helpers/respone.helpers.js";
import { authService } from "../service/auth.service.js";

export const authController = {
  // 1. Đăng ký tài khoản
  async register(req, res) {
    const result = await authService.register(req.body);
    const resData = responseSuccess(
      result,
      "Đăng ký tài khoản thành công",
      201,
    );
    return res.status(resData.statusCode).json(resData);
  },

  // 2. Đăng nhập
  async login(req, res) {
    const result = await authService.login(req.body);
    const resData = responseSuccess(result, "Đăng nhập thành công", 200);
    return res.status(resData.statusCode).json(resData);
  },

  // 3. Cấp mới token khi Access Token hết hạn
  async refreshToken(req, res) {
    const { refreshToken } = req.body || {};
    const result = await authService.refreshToken(refreshToken);
    const resData = responseSuccess(result, "Làm mới token thành công", 200);
    return res.status(resData.statusCode).json(resData);
  },

  // 4. Đăng xuất (Thu hồi Refresh Token & Blacklist Access Token)
  async logout(req, res) {
    // req.user được middleware auth gán vào sau khi giải mã token
    const userId = req.user.id;

    // Lấy accessToken từ header để đưa vào Blacklist
    const authHeader = req.headers.authorization;
    const accessToken = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : req.headers.token;

    await authService.logout(userId, accessToken);

    const resData = responseSuccess(null, "Đăng xuất thành công", 200);
    return res.status(resData.statusCode).json(resData);
  },
};
