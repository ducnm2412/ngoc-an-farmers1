import type { Product, SubcategoryId } from '@/types'
import { productRef, USE_REFERENCE_IMAGES } from '@/config/demo'
import { GIFT_CATEGORY, withGiftPackage } from '@/config/giftPackages'
import { demoProducts } from './demoProducts'

/**
 * DỮ LIỆU MINH HỌA CHO DEMO.
 * - Giá là GIÁ THAM KHẢO, chờ bảng giá thật từ khách. // TODO(xac-nhan): bảng giá
 * - Ảnh là ảnh minh họa (xem docs/IMAGE_CREDITS.md), chưa phải ảnh sản phẩm thật.
 * - ocopCertified: chỉ true khi sản phẩm ĐÃ đạt OCOP thật.
 */

const P = '/images/photos'

const baseProducts: Product[] = [
  // ───────────── 1. Hoa tươi ─────────────
  {
    id: 'p01',
    slug: 'bo-hoa-huong-duong-nang-mai',
    name: 'Bó hoa Hướng Dương Nắng Mai',
    category: 'hoa-tuoi',
    sub: 'bo-huong-duong',
    occasions: ['sinh-nhat', 'chuc-mung', 'tot-nghiep', 'khai-giang'],
    price: 450000,
    unit: 'bó',
    images: [`${P}/flower-bouquet.webp`],
    origin: 'viet',
    ocopCertified: false,
    featured: true,
    short: 'Hướng dương, hồng kem và cát tường gói giấy kraft, rạng rỡ cho ngày vui.',
    description:
      'Bó hoa phối hướng dương, hồng kem và hồng cam điểm lá bạch đàn, gói giấy kraft mộc mạc cùng nơ lụa. Thích hợp tặng sinh nhật, tốt nghiệp hay chúc mừng thành công.',
    originNote:
      'Hoa tươi chọn từ nhà vườn Việt, cắm trong ngày để giữ độ tươi lâu nhất khi trao tay.',
  },
  {
    id: 'p02',
    slug: 'binh-hoa-de-ban-diu-dang',
    name: 'Bình hoa để bàn Dịu Dàng',
    category: 'hoa-tuoi',
    occasions: ['sinh-nhat', '8-3', '20-11', 'chuc-mung'],
    price: 380000,
    unit: 'bình',
    images: [`${P}/flower-table.webp`],
    origin: 'viet',
    ocopCertified: false,
    short: 'Hồng kem, mao lương cam trong bình gốm đất nung, xinh xắn cho bàn làm việc.',
    description:
      'Bình hoa nhỏ gọn cắm hồng kem, mao lương cam và cát tường trắng trong bình gốm đất nung. Đặt bàn làm việc, bàn ăn hay làm quà tặng 8/3, 20/11 đều tinh tế.',
    originNote:
      'Hoa tươi từ nhà vườn Việt, bình gốm đất nung thủ công dùng lại được sau khi hoa tàn.',
  },
  {
    id: 'p03',
    slug: 'bo-hoa-tri-an-thay-co',
    name: 'Bó hoa Tri Ân Thầy Cô',
    category: 'hoa-tuoi',
    occasions: ['20-11', 'tot-nghiep'],
    price: 320000,
    unit: 'bó',
    images: [`${P}/flower-bouquet.webp`],
    origin: 'viet',
    ocopCertified: false,
    short: 'Bó hoa tông vàng cam ấm áp, gửi lời cảm ơn chân thành đến thầy cô.',
    description:
      'Bó hoa tông vàng cam ấm áp, kèm thiệp viết tay theo lời nhắn của bạn. Món quà nhỏ mà trọn vẹn để tri ân thầy cô dịp 20/11 hoặc ngày tốt nghiệp.',
    originNote: 'Hoa tươi từ nhà vườn Việt, bó trong ngày theo đơn đặt trước.',
  },
  {
    id: 'p04',
    slug: 'lang-hoa-yeu-thuong',
    name: 'Lẵng hoa Yêu Thương',
    category: 'hoa-tuoi',
    occasions: ['14-2', '8-3', 'sinh-nhat'],
    price: 520000,
    unit: 'lẵng',
    images: [`${P}/flower-table.webp`],
    origin: 'viet',
    ocopCertified: false,
    short: 'Lẵng hoa hồng pastel dịu ngọt, thay lời muốn nói cho người thương.',
    description:
      'Lẵng hoa hồng pastel phối mao lương và lá xanh, dịu dàng mà nổi bật. Thích hợp cho 14/2, 8/3 hoặc sinh nhật người thương, kèm thiệp ghi lời nhắn riêng.',
    originNote: 'Hoa tươi từ nhà vườn Việt, cắm tay theo từng đơn hàng.',
  },

  // ───────────── 2. Trái cây tươi ─────────────
  {
    id: 'p05',
    slug: 'xoai-cat-hoa-loc',
    name: 'Xoài cát Hòa Lộc',
    category: 'trai-cay-tuoi',
    sub: 'trong-nuoc',
    occasions: ['cung-le'],
    price: 95000,
    unit: 'kg',
    images: [`${P}/mango.webp`],
    origin: 'viet',
    ocopCertified: false,
    certs: ['dac-san-vung-mien'], // nhãn Đặc sản vùng miền (không phải chứng nhận)
    featured: true,
    short: 'Xoài chín cây thơm lừng, thịt vàng mịn, ngọt thanh đặc trưng miền Tây.',
    description:
      'Xoài cát Hòa Lộc chín cây, thịt vàng mịn, ngọt thanh và thơm đặc trưng. Ăn tươi, làm sinh tố hay bày mâm cúng đều đẹp mắt.',
    originNote:
      'Trái cây Việt tuyển chọn từ vườn canh tác sạch, ưu tiên nguồn hàng đạt chuẩn xuất khẩu.',
  },
  {
    id: 'p06',
    slug: 'buoi-da-xanh',
    name: 'Bưởi da xanh ruột hồng',
    category: 'trai-cay-tuoi',
    sub: 'trong-nuoc',
    occasions: ['cung-le', 'dam-gio'],
    price: 85000,
    unit: 'trái',
    images: [`${P}/fruit-fresh.webp`],
    origin: 'xuat-khau',
    ocopCertified: false,
    certs: ['dac-san-vung-mien'], // nhãn Đặc sản vùng miền (không phải chứng nhận)
    featured: true,
    short: 'Bưởi vỏ mỏng, múi hồng mọng nước, vị ngọt dịu, hợp bày mâm ngũ quả.',
    description:
      'Bưởi da xanh ruột hồng vỏ mỏng, múi mọng nước và ngọt dịu. Trái tròn đẹp, rất hợp để đặt chính giữa mâm ngũ quả ngày rằm, lễ Tết.',
    originNote: 'Hàng Việt đạt chuẩn xuất khẩu, chọn trái đều, cuống tươi.',
  },
  {
    id: 'p07',
    slug: 'gio-trai-cay-sum-vay',
    name: 'Giỏ trái cây Sum Vầy',
    category: 'qua-tang',
    occasions: ['sinh-nhat', 'chuc-mung', 'cung-le'],
    price: 650000,
    unit: 'giỏ',
    images: [`${P}/fruit-basket.webp`],
    origin: 'viet',
    ocopCertified: false,
    featured: true,
    short: 'Giỏ mây đầy xoài, bưởi, thanh long, măng cụt, thắt nơ cam trang nhã.',
    description:
      'Giỏ mây xếp xoài, bưởi, thanh long, măng cụt và cam theo mùa, thắt nơ cam cùng thiệp lời chúc. Quà biếu lịch sự cho người lớn tuổi, đối tác hay dịp thăm hỏi.',
    originNote:
      'Ưu tiên trái cây Việt theo mùa, sắp xếp thủ công và kiểm tra từng trái trước khi giao.',
  },
  {
    id: 'p08',
    slug: 'set-trai-cay-sinh-nhat',
    name: 'Set trái cây sinh nhật Ngọt Ngào',
    category: 'qua-tang',
    occasions: ['sinh-nhat'],
    price: 420000,
    unit: 'set',
    images: [`${P}/hero.webp`],
    origin: 'viet',
    ocopCertified: false,
    short: 'Set trái cây nhiệt đới nhiều màu sắc, thay bánh kem cho buổi tiệc lành.',
    description:
      'Set trái cây nhiệt đới nhiều màu: chôm chôm, măng cụt, thanh long, xoài và chuối. Lựa chọn tươi mát, lành mạnh cho tiệc sinh nhật gia đình.',
    originNote: 'Trái cây Việt theo mùa, cắt xếp trong ngày giao.',
  },
  {
    id: 'p09',
    slug: 'nho-xanh-khong-hat',
    name: 'Nho xanh không hạt',
    category: 'trai-cay-tuoi',
    sub: 'nhap-khau',
    occasions: ['sinh-nhat', 'chuc-mung'],
    price: 180000,
    unit: 'kg',
    images: [`${P}/fruit-basket.webp`],
    origin: 'nhap-khau',
    ocopCertified: false,
    short: 'Nho xanh giòn ngọt, dùng phối giỏ quà hoặc ăn tráng miệng hằng ngày.',
    description:
      'Nho xanh không hạt giòn ngọt, thường dùng phối cùng trái cây Việt trong giỏ quà hoặc làm món tráng miệng.',
    originNote: 'Hàng nhập khẩu, có nguồn gốc rõ ràng.',
  },

  // ───────────── 3. Sản phẩm thực dưỡng (gồm thực phẩm dinh dưỡng – có nhóm con) ─────────────
  {
    id: 'p10',
    slug: 'mat-ong-hoa-ca-phe',
    name: 'Mật ong hoa cà phê',
    category: 'thuc-duong',
    occasions: ['chuc-mung', '20-11'],
    price: 210000,
    unit: 'hũ 500 ml',
    images: [`${P}/honey.webp`],
    origin: 'viet',
    ocopCertified: false,
    // TODO(xac-nhan): biểu tượng OCOP chỉ để minh họa nhóm Sản phẩm thực dưỡng (nhãn "Mẫu"), chờ danh sách đạt chuẩn thật
    certs: ['ocop'],
    certSample: true,
    featured: true,
    short: 'Mật ong nguyên chất sánh vàng, hương hoa cà phê dịu nhẹ từ Tây Nguyên.',
    description:
      'Mật ong nguyên chất sánh vàng, hương hoa cà phê dịu nhẹ. Pha nước ấm buổi sáng, dùng cùng trà hoặc làm quà biếu sức khỏe.',
    originNote:
      'Đặc sản nông sản Việt, ưu tiên sản phẩm đạt chuẩn OCOP và có nguồn gốc rõ ràng.',
  },
  {
    id: 'p11',
    slug: 'hat-dieu-rang-muoi',
    name: 'Hạt điều rang muối',
    category: 'thuc-duong',
    occasions: ['chuc-mung', 'sinh-nhat'],
    price: 230000,
    unit: 'hũ 500 g',
    images: [`${P}/cashew.webp`],
    origin: 'viet',
    ocopCertified: false,
    // TODO(xac-nhan): biểu tượng OCOP chỉ để minh họa (nhãn "Mẫu"), chờ danh sách đạt chuẩn thật
    certs: ['ocop'],
    certSample: true,
    featured: true,
    short: 'Hạt điều loại to, rang củi giòn bùi, vị mặn nhẹ, ăn vặt lành mạnh.',
    description:
      'Hạt điều loại to, rang củi còn nguyên vỏ lụa, giòn bùi và mặn nhẹ. Món ăn vặt lành mạnh cho cả nhà và là lựa chọn quà biếu được ưa chuộng.',
    originNote: 'Đặc sản nông sản Việt, ưu tiên sản phẩm đạt chuẩn OCOP.',
  },
  // 3 món dưới: minh họa các biểu tượng còn lại của nhóm thực dưỡng (nhãn "Mẫu"), chưa có giá
  // TODO(xac-nhan): thay bằng sản phẩm thật kèm chứng nhận thật + giá
  {
    id: 'p28',
    slug: 'thanh-long-ruot-trang-xuat-khau',
    name: 'Thanh long ruột trắng chuẩn xuất khẩu',
    category: 'thuc-duong',
    occasions: [],
    price: null,
    unit: 'kg',
    images: [`${P}/fruit-thanh-long.webp`],
    origin: 'xuat-khau',
    ocopCertified: false,
    certs: ['xuat-khau', 'globalgap'],
    certSample: true,
    short: 'Thanh long vỏ hồng tai xanh, ruột trắng ngọt mát, tuyển theo chuẩn hàng xuất khẩu.',
    description:
      'Thanh long ruột trắng vỏ đỏ hồng, tai xanh tươi, trái đều. Tuyển theo tiêu chuẩn hàng xuất khẩu, dùng ăn tươi hoặc bày mâm lễ.',
  },
  {
    id: 'p29',
    slug: 'nhan-xuong-vietgap',
    name: 'Nhãn xuồng canh tác VietGAP',
    category: 'thuc-duong',
    occasions: [],
    price: null,
    unit: 'kg',
    images: [`${P}/fruit-nhan.webp`],
    origin: 'viet',
    ocopCertified: false,
    certs: ['vietgap'],
    certSample: true,
    short: 'Nhãn xuồng cơm dày, ráo, ngọt thanh, từ vườn canh tác theo quy trình VietGAP.',
    description: 'Nhãn xuồng trái to, cơm dày giòn, ngọt thanh. Thu hoạch từ vườn canh tác theo quy trình VietGAP.',
  },
  {
    id: 'p30',
    slug: 'chuoi-gia-phat-thai-thap',
    name: 'Chuối già vùng trồng phát thải thấp',
    category: 'thuc-duong',
    occasions: [],
    price: null,
    unit: 'nải',
    images: [`${P}/fruit-chuoi.webp`],
    origin: 'viet',
    ocopCertified: false,
    certs: ['phat-thai-thap'],
    certSample: true,
    short: 'Nải chuối già chín vàng đều, từ vùng trồng theo hướng phát thải thấp.',
    description: 'Chuối già chín vàng tự nhiên, thơm ngọt, nải đều trái. Dùng ăn hằng ngày hoặc bày mâm cúng.',
  },
  {
    id: 'p12',
    slug: 'gao-lut-do-huu-co',
    name: 'Gạo lứt đỏ canh tác hữu cơ',
    category: 'thuc-duong',
    sub: 'bot-ngu-coc-hat',
    occasions: [],
    price: 120000,
    unit: 'túi 2 kg',
    images: [`${P}/brown-rice.webp`],
    origin: 'viet',
    ocopCertified: false,
    featured: true,
    short: 'Gạo lứt đỏ dẻo thơm, giàu chất xơ, hợp chế độ thực dưỡng, eat clean.',
    description:
      'Gạo lứt đỏ canh tác hữu cơ, hạt dẻo thơm và giàu chất xơ. Phù hợp cho người ăn thực dưỡng, eat clean hoặc cần kiểm soát cân nặng.',
    originNote: 'Nông sản Việt canh tác sạch, phát thải thấp.',
  },
  {
    id: 'p13',
    slug: 'tra-xanh-thai-nguyen',
    name: 'Trà xanh Thái Nguyên',
    category: 'thuc-duong',
    sub: 'tra-ca-phe-ca-cao-sam',
    occasions: ['20-11', 'dam-gio'],
    price: 160000,
    unit: 'gói 200 g',
    images: [`${P}/nutrition.webp`],
    origin: 'viet',
    ocopCertified: false,
    short: 'Búp trà xanh sao tay, nước xanh trong, chát nhẹ và hậu ngọt sâu.',
    description:
      'Trà xanh búp nhỏ sao tay, nước pha xanh trong, chát nhẹ và hậu ngọt sâu. Món quà tao nhã cho người lớn tuổi hay dịp tri ân.',
    originNote: 'Đặc sản trà Việt, tuyển chọn từ vùng trà truyền thống.',
  },

  // ───────────── 4. Quà tặng ─────────────
  {
    id: 'p14',
    slug: 'mam-ngu-qua-binh-an',
    name: 'Mâm ngũ quả Bình An',
    category: 'qua-tang',
    occasions: ['cung-le', 'dam-gio'],
    price: 750000,
    unit: 'mâm',
    images: [`${P}/mam-ngu-qua.webp`],
    origin: 'viet',
    ocopCertified: false,
    featured: true,
    short: 'Mâm ngũ quả bưởi, xoài, thanh long, quất xếp trang nghiêm, sẵn sàng dâng lễ.',
    description:
      'Mâm ngũ quả xếp sẵn với bưởi da xanh, xoài, thanh long, chuối và quất, bày trang nghiêm theo đúng lễ nghi. Có thể đặt kèm bình hoa cúc để trọn bộ.',
    originNote: 'Trái cây Việt chọn trái đẹp, đều màu, xếp tay trong ngày giao.',
  },
  {
    id: 'p15',
    slug: 'hop-qua-nong-san-viet',
    name: 'Hộp quà Nông Sản Việt',
    category: 'qua-tang',
    occasions: ['chuc-mung', 'sinh-nhat', '20-11'],
    price: 690000,
    unit: 'hộp',
    images: [`${P}/gift-box.webp`],
    origin: 'viet',
    ocopCertified: false,
    featured: true,
    short: 'Hộp quà mật ong, trà, hạt điều, trái cây sấy, gói kraft thắt nơ cam.',
    description:
      'Hộp quà gồm mật ong, trà, hạt điều và trái cây sấy, lót rơm và thắt nơ cam. Món quà biếu đậm chất Việt cho đối tác, thầy cô hay ông bà.',
    originNote: 'Tuyển chọn từ đặc sản nông sản Việt, ưu tiên sản phẩm OCOP.',
  },
  {
    id: 'p16',
    slug: 'mam-le-hoa-trai-cay-thanh-kinh',
    name: 'Mâm lễ hoa – trái cây Thành Kính',
    category: 'qua-tang',
    occasions: ['dam-gio', 'cung-le'],
    price: 980000,
    unit: 'bộ',
    // Ảnh riêng (mâm trái cây + bình cúc vàng), không dùng chung với "Bình An"
    images: [`${P}/mam-cung-hoa-qua.webp`],
    origin: 'viet',
    ocopCertified: false,
    short: 'Trọn bộ mâm trái cây và bình cúc vàng cho ngày giỗ, chu đáo thành kính.',
    description:
      'Trọn bộ mâm trái cây và bình hoa cúc vàng cho ngày giỗ, ngày rằm. Gia đình bận rộn vẫn giữ trọn lễ nghi, chỉ cần chọn ngày giờ giao.',
    originNote: 'Trái cây Việt và hoa tươi, chuẩn bị trong ngày giao.',
  },

  // ───────────── 6. Cây xanh – Dụng cụ – Đất trồng ─────────────
  {
    id: 'p17',
    slug: 'cay-kim-ngan-chau-gom',
    name: 'Cây kim ngân chậu gốm',
    category: 'dung-cu-trong-cay',
    sub: 'cay-xanh',
    occasions: ['chuc-mung', 'khai-giang'],
    price: 350000,
    unit: 'chậu',
    images: [`${P}/plant-fengshui.webp`],
    origin: 'viet',
    ocopCertified: false,
    featured: true,
    short: 'Kim ngân thân bện trong chậu gốm men cam, mang ý nghĩa tài lộc.',
    description:
      'Cây kim ngân thân bện trồng trong chậu gốm men cam đất. Dễ chăm, hợp đặt văn phòng hay phòng khách và làm quà mừng khai trương.',
    originNote: 'Cây giống từ nhà vườn Việt, chậu gốm thủ công.',
  },
  {
    id: 'p18',
    slug: 'cay-phat-loc-de-ban',
    name: 'Cây phát lộc để bàn',
    category: 'dung-cu-trong-cay',
    sub: 'cay-xanh',
    occasions: ['chuc-mung', 'khai-giang', 'tot-nghiep'],
    price: 180000,
    unit: 'chậu',
    images: [`${P}/plant-fengshui.webp`],
    origin: 'viet',
    ocopCertified: false,
    short: 'Phát lộc nhỏ xinh để bàn, xanh tươi quanh năm, chẳng tốn công chăm.',
    description:
      'Cây phát lộc nhỏ gọn trong chậu gốm, xanh tươi quanh năm và rất dễ chăm. Món quà may mắn cho năm học mới hay ngày ra trường.',
    originNote: 'Cây giống từ nhà vườn Việt.',
  },

  {
    id: 'p24',
    slug: 'dat-trong-gia-the-dinh-duong',
    name: 'Đất trồng & giá thể dinh dưỡng',
    category: 'dung-cu-trong-cay',
    sub: 'dat-trong',
    occasions: [],
    price: 60000,
    unit: 'bao 10 dm³',
    images: [`${P}/garden-supplies.webp`],
    origin: 'viet',
    ocopCertified: false,
    short: 'Đất sạch trộn xơ dừa, trấu hun, tơi xốp giữ ẩm tốt cho cây trồng.',
    description:
      'Đất sạch phối trộn xơ dừa và trấu hun, tơi xốp, thoát nước tốt và giữ ẩm vừa đủ. Dùng cho cây kiểng, rau sạch và cây để bàn.',
    originNote: 'Vật tư nông nghiệp sản xuất trong nước.',
  },
  {
    id: 'p25',
    slug: 'chau-dat-nung-thu-cong',
    name: 'Chậu đất nung thủ công',
    category: 'dung-cu-trong-cay',
    sub: 'chau',
    occasions: [],
    price: 55000,
    unit: 'chậu',
    images: [`${P}/garden-supplies.webp`],
    origin: 'viet',
    ocopCertified: false,
    short: 'Chậu đất nung mộc thoáng khí, màu cam đất ấm, hợp mọi góc nhà.',
    description:
      'Chậu đất nung mộc làm thủ công, thoáng khí giúp rễ cây khỏe. Màu cam đất ấm áp, hợp ban công, bậu cửa và bàn làm việc.',
    originNote: 'Sản phẩm làng nghề gốm Việt.',
  },
  {
    id: 'p26',
    slug: 'hat-giong-rau-sach',
    name: 'Hạt giống rau sạch',
    category: 'dung-cu-trong-cay',
    sub: 'dung-cu-trong',
    occasions: [],
    price: 20000,
    unit: 'gói',
    images: [`${P}/garden-supplies.webp`],
    origin: 'viet',
    ocopCertified: false,
    short: 'Hạt giống rau ăn lá dễ trồng, nảy mầm khỏe cho vườn rau tại nhà.',
    description:
      'Hạt giống rau ăn lá dễ trồng như cải, rau muống, xà lách. Nảy mầm khỏe, phù hợp trồng chậu ban công hay sân thượng.',
    originNote: 'Hạt giống có nguồn gốc rõ ràng.',
  },
]

/** Demo nội bộ: thay ảnh bằng ảnh tham khảo khớp món khi bật công tắc (config/demo.ts). Mặc định giữ nguyên. */
const withRefImages: Product[] = baseProducts.map((p) => {
  const ref = productRef(p.id)
  return ref ? { ...p, images: [ref], imageFocus: undefined } : p
})

/** Phần dữ liệu demo thay thế hoàn toàn: hoa, trái cây, cây xanh, thực dưỡng có nhóm con (= Thực phẩm dinh dưỡng cũ). Quà tặng, thực dưỡng chứng nhận (không nhóm con), đất/chậu/dụng cụ: dữ liệu demo được cộng thêm */
const demoReplaces = (p: Product) =>
  p.category === 'hoa-tuoi' || p.category === 'trai-cay-tuoi' || (p.category === 'thuc-duong' && !!p.sub) || p.sub === 'cay-xanh'

/**
 * Quà tặng, mâm lễ (21/12/2026): nhóm con = loại quà. Món Quà tặng có chữ "mâm" → Mâm lễ, "bó" → Hoa bó, còn lại → Lẵng hoa;
 * mọi sản phẩm thực dưỡng cũng nằm trong Gói quà thực dưỡng (alsoIn); cây xanh không thuộc Quà tặng. Sau đó gắn gói theo giá (`goi`).
 * CMS tự làm việc này khi có dữ liệu thật (be/src/lib/giftClassify.ts); ở đây chỉ cho bản tĩnh.
 */
const giftTypeOf = (name: string): SubcategoryId =>
  /mâm/i.test(name) ? 'qua-mam-dang-le' : /(?<!\p{L})bó(?!\p{L})/iu.test(name) ? 'qua-hoa-bo' : 'qua-lang-hoa'

function toGiftModel(p: Product): Product {
  const giftSub: SubcategoryId | undefined = p.category === 'thuc-duong' ? 'qua-thuc-duong' : undefined
  const q =
    p.category === GIFT_CATEGORY
      ? { ...p, sub: giftTypeOf(p.name) }
      : giftSub && !p.alsoIn?.some((m) => m.category === GIFT_CATEGORY)
        ? { ...p, alsoIn: [...(p.alsoIn ?? []), { category: GIFT_CATEGORY, sub: giftSub } as const] }
        : p
  return withGiftPackage(q)
}

/**
 * Demo nội bộ (NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1): dùng dữ liệu tham khảo từ 4 file JSON (data/demoProducts.ts).
 * Mặc định: sản phẩm minh họa bên trên.
 */
export const products: Product[] = (
  USE_REFERENCE_IMAGES ? [...demoProducts, ...withRefImages.filter((p) => !demoReplaces(p))] : withRefImages
)
  // Khách chốt 21/12/2026: Hoa tươi chưa có sản phẩm (sau bán theo bó chưa gói); trái cây tươi bán theo kg
  .filter((p) => p.category !== 'hoa-tuoi')
  .map((p) => (p.category === 'trai-cay-tuoi' ? { ...p, unit: 'kg' } : p))
  .map((p) => ({ ...p, alsoIn: p.category === 'dung-cu-trong-cay' ? p.alsoIn?.filter((m) => m.category !== GIFT_CATEGORY) : p.alsoIn }))
  .map(toGiftModel)

/**
 * Khối nhóm trang chủ khi bật demo nội bộ: chỉ lấy sản phẩm thật từ 4 file JSON (data/demoProducts.ts);
 * nhóm không có món nào từ JSON thì dùng toàn bộ (lib/catalog.ts getShowcaseProducts). Tắt demo → mọi sản phẩm.
 */
export const showcasePool: string[] | undefined = USE_REFERENCE_IMAGES ? demoProducts.map((p) => p.slug) : undefined
