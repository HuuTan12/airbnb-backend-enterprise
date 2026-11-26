import { ROLE } from "../common/constants/app.constants.js";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "../common/helpers/error.helpers.js";
import prisma from "../common/prisma/connect.prisma.js";

// Thông tin chi tiết kèm theo khi lấy đơn đặt phòng
const INCLUDE_DETAIL = {
  phong: {
    select: {
      id: true,
      tenPhong: true,
      giaTien: true,
      hinhAnh: true,
      khach: true,
    },
  },
  nguoiDung: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
};

export const datPhongService = {
  // 1. Lấy tất cả đơn đặt phòng (Admin)
  async getAll() {
    const getListPhong = await prisma.datPhong.findMany({
      include: INCLUDE_DETAIL,
      orderBy: { id: "desc" },
    });
    return getListPhong;
  },

  // 2. Lấy phòng theo ID (hỗ trợ cả getById lẫn getPhongByID)
  async getById(id, currentUser) {
    const bookingID = await prisma.datPhong.findUnique({
      where: { id: Number(id) },
      include: INCLUDE_DETAIL,
    });
    if (!bookingID) {
      throw new NotFoundException(`Không tìm thấy đơn đặt phòng với ID: ${id}`);
    }
    // Người đặt hoặc Admin mới có quyền xem
    if (
      currentUser.role !== ROLE.ADMIN &&
      bookingID.maNguoiDung !== currentUser.id
    ) {
      throw new ForbiddenException(
        "Bạn không có quyền xem đơn đặt phòng của người khác"
      );
    }
    return bookingID;
  },

  // Alias để không bao giờ bị lệch tên hàm
  async getPhongByID(id, currentUser) {
    return this.getById(id, currentUser);
  },

  // 3. Lấy lịch sử đặt phòng theo người dùng
  async getByUser(maNguoiDung, currentUser) {
    if (
      currentUser.role !== ROLE.ADMIN &&
      Number(maNguoiDung) !== currentUser.id
    ) {
      throw new ForbiddenException(
        "Bạn không có quyền xem lịch sử đặt phòng của người này"
      );
    }
    const listBooking = await prisma.datPhong.findMany({
      where: { maNguoiDung: Number(maNguoiDung) },
      include: INCLUDE_DETAIL,
      orderBy: { id: "desc" },
    });
    return listBooking;
  },

  // 4. Đặt phòng mới (hỗ trợ cả tên create lẫn createPhong)
  async create(body, currentUser) {
    const { maPhong, ngayDen, ngayDi, soLuongKhach } = body;
    const checkIn = new Date(ngayDen);
    const checkOut = new Date(ngayDi);

    // 1. Kiểm tra ngày đi phải sau ngày đến
    if (checkIn >= checkOut) {
      throw new BadRequestException(
        "Ngày đi (ngayDi) phải sau ngày đến (ngayDen)"
      );
    }

    // 2. Kiểm tra ngày đến không được ở quá khứ
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (checkIn < today) {
      throw new BadRequestException("Ngày đến không được ở trong quá khứ");
    }

    // 3. Kiểm tra phòng có tồn tại không & Sức chứa tối đa
    const phong = await prisma.phong.findUnique({
      where: { id: Number(maPhong) },
    });
    if (!phong) {
      throw new NotFoundException(`Phòng có ID ${maPhong} không tồn tại`);
    }
    if (Number(soLuongKhach) > phong.khach) {
      throw new BadRequestException(
        `Phòng này chỉ chứa tối đa ${phong.khach} khách`
      );
    }

    // 4. THUẬT TOÁN KIỂM TRA TRÙNG LỊCH:
    // Phòng đã có người đặt nếu: (ngayDen < checkOut) VÀ (ngayDi > checkIn)
    const existingBooking = await prisma.datPhong.findFirst({
      where: {
        maPhong: Number(maPhong),
        AND: [{ ngayDen: { lt: checkOut } }, { ngayDi: { gt: checkIn } }],
      },
    });
    if (existingBooking) {
      throw new ConflictException(
        "Phòng đã có người đặt trong khoảng thời gian này, vui lòng chọn ngày khác!"
      );
    }

    // 5. Xác định người đặt: Admin có thể đặt hộ (body.maNguoiDung), còn User thì luôn là currentUser.id
    const maNguoiDung =
      currentUser.role === ROLE.ADMIN && body.maNguoiDung
        ? Number(body.maNguoiDung)
        : currentUser.id;

    const newBooking = await prisma.datPhong.create({
      data: {
        maPhong: Number(maPhong),
        ngayDen: checkIn,
        ngayDi: checkOut,
        soLuongKhach: Number(soLuongKhach),
        maNguoiDung,
      },
      include: INCLUDE_DETAIL,
    });
    return newBooking;
  },

  // Alias createPhong
  async createPhong(body, currentUser) {
    return this.create(body, currentUser);
  },

  // 5. Cập nhật đơn đặt phòng
  async update(id, body, currentUser) {
    const booking = await this.getById(id, currentUser);
    const checkIn = body.ngayDen ? new Date(body.ngayDen) : booking.ngayDen;
    const checkOut = body.ngayDi ? new Date(body.ngayDi) : booking.ngayDi;

    if (checkIn >= checkOut) {
      throw new BadRequestException("Ngày đi phải sau ngày đến");
    }

    const maPhong = body.maPhong ? Number(body.maPhong) : booking.maPhong;

    // Kiểm tra trùng lịch (loại trừ chính đơn đặt phòng đang sửa id này)
    const existingBooking = await prisma.datPhong.findFirst({
      where: {
        id: { not: Number(id) },
        maPhong,
        AND: [{ ngayDen: { lt: checkOut } }, { ngayDi: { gt: checkIn } }],
      },
    });

    if (existingBooking) {
      throw new ConflictException(
        "Khoảng thời gian mới đã bị trùng với lịch của khách khác"
      );
    }

    const updated = await prisma.datPhong.update({
      where: { id: Number(id) },
      data: {
        maPhong,
        ngayDen: checkIn,
        ngayDi: checkOut,
        soLuongKhach: body.soLuongKhach
          ? Number(body.soLuongKhach)
          : booking.soLuongKhach,
      },
      include: INCLUDE_DETAIL,
    });
    return updated;
  },

  // 6. Hủy đặt phòng
  async remove(id, currentUser) {
    await this.getById(id, currentUser);
    await prisma.datPhong.delete({
      where: { id: Number(id) },
    });
    return true;
  },
};
