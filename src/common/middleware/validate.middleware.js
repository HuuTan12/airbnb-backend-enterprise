//middleware kiểm tra nhận vào một zod và kiểm tra trên req.body
export const checkValidate = (schema) => (req, res, next) => {
  // schema.parse sẽ ném ra ZodError nếu dữ liệu sai
  // handleError.middleware ở cuối server sẽ tự động bắt lấy và format đẹp mắt!
  req.body = schema.parse(req.body);
  next();
};
