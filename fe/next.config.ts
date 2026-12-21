import type { NextConfig } from "next";

/**
 * Ảnh từ CMS (lib/cms.ts): Cloudinary (res.cloudinary.com/<cloud>/image/upload/…) hoặc,
 * khi be chưa cấu hình Cloudinary, ảnh lưu cục bộ trên chính CMS (CMS_URL/media/…).
 */
const cloud = process.env.CLOUDINARY_CLOUD_NAME;
const cmsUrl = process.env.CMS_URL ? new URL(process.env.CMS_URL) : null;
/** Ảnh lưu trên hosting: CMS trả URL <tên miền web>/media/… (CMS_PUBLIC_URL = tên miền web, web chuyển tiếp /media sang CMS) */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : null;
const isLocalCms = !!cmsUrl && ["localhost", "127.0.0.1"].includes(cmsUrl.hostname);

/** Build ngay trên hosting chia sẻ (gói giới hạn ~100 tiến trình + luồng): deploy/server-deploy.sh đặt NEXT_LOW_RESOURCES=1
 *  → 1 worker dựng trang tĩnh, plugin Turbopack (Tailwind) chạy bằng luồng thay vì mở thêm tiến trình Node. */
const lowResources = process.env.NEXT_LOW_RESOURCES === "1";

const nextConfig: NextConfig = {
  // Hosting cPanel (Passenger): gói chạy độc lập, không cần node_modules trên hosting – deploy/pack-cpanel.mjs đặt NEXT_OUTPUT=standalone. Vercel không đổi.
  ...(process.env.NEXT_OUTPUT === "standalone" ? { output: "standalone" as const } : {}),
  images: {
    // 90: ảnh sản phẩm (thẻ + trang chi tiết) nén nhẹ hơn cho rõ nét (khách yêu cầu 21/12/2026); còn lại mặc định 75
    qualities: [75, 90],
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com", pathname: cloud ? `/${cloud}/image/upload/**` : "/**" },
      ...(cmsUrl
        ? [
            {
              protocol: cmsUrl.protocol.replace(":", "") as "http" | "https",
              hostname: cmsUrl.hostname,
              port: cmsUrl.port,
              pathname: "/media/**",
            },
          ]
        : []),
      ...(siteUrl && siteUrl.hostname !== cmsUrl?.hostname
        ? [{ protocol: siteUrl.protocol.replace(":", "") as "http" | "https", hostname: siteUrl.hostname, port: siteUrl.port, pathname: "/media/**" }]
        : []),
    ],
    // CMS chạy trên máy (localhost) chỉ khi dev; web thật dùng Cloudinary
    dangerouslyAllowLocalIP: isLocalCms && process.env.NODE_ENV !== "production",
  },
  experimental: {
    ...(lowResources ? { cpus: 1, turbopackPluginRuntimeStrategy: "workerThreads" as const } : {}),
    agentFeedback: true,
    agentUpgrade: "security",
  },
  /**
   * Multi-Zones: vào admin bằng chính tên miền web (`<web>/admin`). Các đường dẫn của CMS chuyển tiếp sang CMS_URL;
   * CMS để mọi file riêng dưới /cms-static (be/next.config.ts) nên không đụng file của web. Không đặt CMS_URL → không chuyển tiếp.
   */
  async rewrites() {
    if (!cmsUrl) return [];
    const cms = cmsUrl.origin;
    return ["/admin", "/admin/:path+", "/api/admin/:path+", "/cms-static/:path+", "/media/:path+"].map((source) => ({
      source,
      destination: `${cms}${source}`,
    }));
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
