export const responseSuccess = (
  content = null,
  message = "Xử lý thành công",
  statusCode = 200,
) => {
  return {
    statusCode,
    message,
    content,
    dateTime: new Date().toISOString(),
    doc: "swagger.com",
  };
};

export const responseError = (
    message = "Đã có lỗi xảy ra",
    statusCode = 500,
    stack = null

) => {

    return {
        statusCode,
        message,
        content:null,
        dateTime: new Date().toISOString(),
        stack:stack,

        // ...(process.env.NODE_ENV !== "production" && stack ? { stack } : {}),
        doc: "swagger.com"

    }

}
