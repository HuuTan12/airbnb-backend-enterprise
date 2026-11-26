import { z } from "zod";

//kiểm tra dữ liệu đăng kí tài khoản
export const registerValidation = z.object({
  name: z
    .string({ required_error: "Vui lòng nhập đầy đủ họ tên" })
    .min(2, "họ tên phải có ít nhất 2 kí tự"),
  email: z
    .string({ required_error: "Vui lòng nhập email" })
    .email("Email không đúng định dạng"),
  password: z
    .string({ required_error: "Vui lòng nhập mật khẩu" })
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  phone: z.string().optional(),
  birthday: z.string().optional(),
  gender: z.boolean().optional(),
});

//kiểm tra dữ liệu đăng nhập
export const loginValidation = z.object({
  email: z
    .string({ required_error: "Vui lòng nhập email" })
    .email("Email không đúng định dạng"),
  password: z
    .string({ required_error: "Vui lòng nhập mật khẩu" })
    .min(1, "Vui lòng nhập mật khẩu"),
});
