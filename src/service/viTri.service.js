import {
  BadRequestException,
  NotFoundException,
} from "../common/helpers/error.helpers.js";
import prisma from "../common/prisma/connect.prisma.js";
import redis from "../common/redis/connect.redis.js";

const CACHE_TTL = 3600; //1tieng
const VI_TRI_CACHE_KEY = "vi_tri_list";

export const viTriService = {
  //lấy tất cả vị trí
  async findAll() {
    //b1: kiểm tra trong redis trước
    const checkRedis = await redis.get(VI_TRI_CACHE_KEY);
    if (checkRedis) {
      //có dữ liệu trả về client là cache hit
      console.log("Cache Hit: Lấy danh sách vị trí từ redis");
      return JSON.parse(checkRedis);
    }
    //b2: không có dữ liệu thì vào query db là cache miss
    console.log("Cache Miss: Truy vấn nhanh danh sách vị trí từ Database");
    const listviTri = await prisma.viTri.findMany({
      orderBy: {
        id: "desc",
      },
    });
    //b3: luu voa redis
    await redis.setex(VI_TRI_CACHE_KEY, CACHE_TTL, JSON.stringify(listviTri));
    return listviTri;
  },

  async findById(id) {
    const viTri = await prisma.viTri.findUnique({
      where: {
        id: Number(id),
      },
    });
    if (!viTri) {
      {
        throw new NotFoundException(`Không tìm thấy vị trí với ID: ${id}`);
      }
    }
    return viTri;
  },
  //tao vi viTri
  async create(body) {
    const newViTri = await prisma.viTri.create({
      data: body,
    });
    await redis.del(VI_TRI_CACHE_KEY);
    return newViTri;
  },
  //cap nhat vi viTri
  async update(id, body) {
    //kiem tra id co ton tai khong
    const checkId = await this.findById(id);
    if (!checkId) {
      throw new NotFoundException(`Không tìm thấy vị trí với ID: ${id}`);
    }
    const updateViTri = await prisma.viTri.update({
      where: {
        id: Number(id),
      },
      data: body,
    });
    await redis.del(VI_TRI_CACHE_KEY);
    return updateViTri;
  },
  // 6. Xóa vị trí
  async remove(id) {
    await this.findById(id);
    // Kiểm tra xem có phòng nào đang thuộc vị trí này không (Tránh lỗi khóa ngoại)
    const countRooms = await prisma.phong.count({
      where: { maViTri: Number(id) },
    });
    if (countRooms > 0) {
      throw new BadRequestException(
        "Không thể xóa vị trí này vì đang có phòng thuê thuộc về nó",
      );
    }
    await prisma.viTri.delete({
      where: { id: Number(id) },
    });
    await redis.del(VI_TRI_CACHE_KEY);
    return true;
  },
  // 7. Cập nhật hình ảnh vị trí
  async uploadImage(id, filePath) {
    await this.findById(id);
    const updated = await prisma.viTri.update({
      where: { id: Number(id) },
      data: { hinhAnh: filePath },
    });
    await redis.del(VI_TRI_CACHE_KEY);
    return updated;
  },

  //Phân trang tìm kiếm vị trí
  async getPage({ pageIndex = 1, pageSize = 10, keyword = "" }) {
    const page = Math.max(1, Number(pageIndex) || 1);
    const size = Math.max(1, Number(pageSize) || 1);
    //cthuc tính
    const skip = (page - 1) * size;
    //tim kím
    const where = keyword
      ? {
          OR: [
            { tenViTri: { contains: keyword } },
            { tinhThanh: { contains: keyword } },
          ],
        }
      : {};
    //chạy song song 2 câu truy vấn
    const [totalRow, data] = await Promise.all([
      prisma.viTri.count({ where }), //đếm bao nhiêu cột
      prisma.viTri.findMany({
        where,
        skip, //bỏ qua bao nhiêu dòng đầu
        take: size, //lấy bao nhiêu dòng
        orderBy: { id: "desc" },
      }),
    ]);
    //trả kết quả
    return {
      pageIndex: page,
      pageSize: size,
      totalRow,
      keyword: keyword,
      data,
    };
  },
};
