import { ebikeContent } from "../data/ebikeContent";
import { bookingVehicles } from "../data/bookingVehicles";
import { vehicles } from "../data/vehicles";
import { BUSINESS } from "../data/business";
import { ENGLISH_HOME } from "./publicPath";

/** "150.000đ/ngày" -> 150000 */
const toVnd = (s: string) => Number(s.replace(/[^\d]/g, "")) || undefined;

const TITLES: Record<string, [string, string]> = {
  "/": ["Thuê Xe Máy Điện Ninh Bình | Xe Cố Đô Xanh", "Electric Motorbike Rental Ninh Binh | Xe Cố Đô Xanh"],
  [ENGLISH_HOME]: ["Thuê Xe Máy Điện Ninh Bình | Xe Cố Đô Xanh", "Electric Motorbike Rental Ninh Binh | Xe Cố Đô Xanh"],
  "/booking": ["Đặt Thuê Xe Máy Điện Ninh Bình Online | Xe Cố Đô Xanh", "Book Electric Motorbike Ninh Binh | Xe Cố Đô Xanh"],
  "/pricing": ["Giá Thuê Xe Máy Điện Ninh Bình 1 Ngày | Xe Cố Đô Xanh", "Electric Motorbike Rental Prices Ninh Binh | Xe Cố Đô Xanh"],
  "/contact": ["Liên hệ Thuê Xe Máy Điện Ninh Bình | Xe Cố Đô Xanh", "Contact – Electric Motorbike Rental Ninh Binh | Xe Cố Đô Xanh"],
  "/news": ["Cẩm nang Thuê Xe Máy Điện Ninh Bình | Xe Cố Đô Xanh", "Electric Motorbike Rental Ninh Binh – Travel Guides | Xe Cố Đô Xanh"],
  "/doi-pin": ["Bản đồ đổi pin VinFast tại Ninh Bình | Xe Cố Đô Xanh", "VinFast Battery Swap Map in Ninh Binh | Xe Cố Đô Xanh"],
  "/faq": ["Câu hỏi khi Thuê Xe Máy Điện Ninh Bình | Xe Cố Đô Xanh", "FAQ – Renting an Electric Motorbike in Ninh Binh | Xe Cố Đô Xanh"],
  "/policy": ["Chính sách Thuê Xe Máy Điện Ninh Bình | Xe Cố Đô Xanh", "Electric Motorbike Rental Policy Ninh Binh | Xe Cố Đô Xanh"],
  "/privacy": ["Chính sách bảo mật | Xe Cố Đô Xanh", "Privacy Policy | Xe Cố Đô Xanh"],
  "/news/kinh-nghiem-thue-xe-may-dien-ninh-binh": ["Kinh nghiệm thuê xe máy điện Ninh Bình | Xe Cố Đô Xanh", "Electric Motorbike Rental Guide Ninh Binh | Xe Cố Đô Xanh"],
};

const DESCRIPTIONS: Record<string, [string, string]> = {
  "/": ["Thuê xe máy điện Ninh Bình từ 120.000đ/ngày. Xe mới, giao tận nơi ở Hoa Lư, Tam Cốc, Tràng An. Giá rõ ràng, gọi 0866 399 986 để đặt xe. Hỗ trợ đặt nhanh.", "Electric motorbike rental in Ninh Binh from VND 120,000/day. New bikes delivered to hotels in Hoa Lu, Tam Coc and Trang An. Clear prices; call +84 866 399 986."],
  [ENGLISH_HOME]: ["Thuê xe máy điện Ninh Bình từ 120.000đ/ngày. Xe mới, giao tận nơi ở Hoa Lư, Tam Cốc, Tràng An. Giá rõ ràng, gọi 0866 399 986 để đặt xe. Hỗ trợ đặt nhanh.", "Electric motorbike rental in Ninh Binh from VND 120,000/day. New bikes delivered to hotels in Hoa Lu, Tam Coc and Trang An. Clear prices; call +84 866 399 986."],
  "/booking": ["Chọn xe, ngày thuê và gửi yêu cầu đặt xe máy điện tại Ninh Bình trong vài phút. Giao xe tận khách sạn, không cần đặt cọc.", "Choose your electric motorbike, rental dates and location. We deliver to your hotel in Ninh Binh. No deposit, pay on delivery."],
  "/pricing": ["Bảng giá thuê xe tại Ninh Bình theo khu vực. Evo Lite từ 150.000đ/ngày, xe đạp trợ lực Phoenix từ 120.000đ/ngày.", "Rental prices by area in Ninh Binh. Evo Lite from 150,000 VND/day and Phoenix e-bikes from 120,000 VND/day."],
  "/contact": ["Liên hệ Xe Cố Đô Xanh để thuê xe máy điện tại Ninh Bình. Gọi hotline, gửi tin nhắn hoặc ghé 61 ngõ 281 Đinh Tiên Hoàng; hỗ trợ hằng ngày từ 07:00 đến 22:00.", "Contact Xe Co Do Xanh to rent an electric motorbike in Ninh Binh. Call, message or visit 61 Alley 281 Dinh Tien Hoang. Open daily 07:00\u201322:00."],
  "/news": ["Cẩm nang thuê xe máy điện Ninh Bình: lịch trình, giá thuê và kinh nghiệm khám phá các điểm du lịch.", "Electric motorbike rental guides for Ninh Binh: routes, prices and travel tips for Tam Coc, Trang An and Hoa Lu."],
  "/doi-pin": ["Tra cứu địa chỉ các tủ đổi pin xe máy điện VinFast trong tỉnh Ninh Bình. Tìm điểm gần bạn và mở chỉ đường trên Google Maps.", "Find VinFast electric motorbike battery swap stations across Ninh Binh Province. Search addresses, find nearby stations and get directions."],
  "/faq": ["Câu hỏi thường gặp khi thuê xe máy điện Ninh Bình: bằng lái, hộ chiếu, giao xe, pin và hủy đặt xe.", "Answers to common questions about renting an electric motorbike in Ninh Binh: licence, passport, delivery, battery and cancellation."],
  "/policy": ["Chính sách và điều kiện thuê xe máy điện tại Xe Cố Đô Xanh, Ninh Bình.", "Terms and conditions for renting an electric motorbike with Xe Co Do Xanh in Ninh Binh."],
  "/privacy": ["Thông tin về cách Xe Cố Đô Xanh xử lý dữ liệu cá nhân.", "Learn how Xe Co Do Xanh handles personal information."],
};

export type RouteMeta = { title: string; description: string; canonical: string; image: string; schemas: object[] };

/** Metadata cho một route. Dùng chung cho trình duyệt (App.tsx) và prerender (entry-server.tsx). */
export function getRouteMeta(path: string, isEnglish: boolean): RouteMeta {
  const L = isEnglish ? 1 : 0;
  const title = (TITLES[path] ?? TITLES["/"])[L];
  const description = (DESCRIPTIONS[path] ?? DESCRIPTIONS["/"])[L];
  const canonical = `${BUSINESS.url}${path}`;
  const schemas: object[] = [];

  if (path === "/faq") {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: ebikeContent[isEnglish ? "EN" : "VI"].faq.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a.join(" ") },
      })),
    });
  }

  if (path === "/" || path === ENGLISH_HOME || path === "/pricing") {
    schemas.push({
      "@context": "https://schema.org",
      "@graph": (path === "/pricing" ? bookingVehicles : vehicles).map((v) => {
        const price = toVnd(v.pricing.day1);
        const name = isEnglish && v.nameEn ? v.nameEn : v.name;
        const specs = isEnglish ? v.specsEn : v.specs;
        return {
          "@type": "Product",
          "@id": `${BUSINESS.url}/#${v.id}`,
          name: isEnglish ? `${name} rental in Ninh Binh` : `Thuê ${name} Ninh Bình`,
          image: `${BUSINESS.url}${v.image}`,
          description: Object.entries(specs).map(([k, val]) => `${k}: ${val}`).join(". "),
          brand: { "@type": "Brand", name: v.name.toLowerCase().includes("phoenix") ? "Phoenix" : "VinFast" },
          ...(price && {
            offers: {
              "@type": "Offer",
              url: `${BUSINESS.url}/booking`,
              priceCurrency: "VND",
              price,
              availability: "https://schema.org/InStock",
              seller: { "@id": `${BUSINESS.url}/#business` },
              priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "VND", unitCode: "DAY" },
            },
          }),
        };
      }),
    });
  }

  return { title, description, canonical, image: `${BUSINESS.url}/og-image.png`, schemas };
}
