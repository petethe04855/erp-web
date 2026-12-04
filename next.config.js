/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // "standalone" is for self-hosted Docker/VPS deployments only.
  // Vercel uses its own serverless build pipeline and does not support it.
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
  async redirects() {
    return [
      {
        source: "/sales-orders",
        destination: "/orders",
        permanent: true,
      },
      {
        source: "/invoice",
        destination: "/invoices",
        permanent: true,
      },
      {
        source: "/stock",
        destination: "/inventory",
        permanent: true,
      },
      {
        source: "/po",
        destination: "/purchase-order",
        permanent: true,
      },
      {
        source: "/pl",
        destination: "/reports",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    // INTERNAL_API_URL: ใช้ตอนรันใน Docker (อ่านตอน server boot)
    // NEXT_PUBLIC_API_URL: browser มาตรฐาน (ถูกฝังตอน build)
    const rawApi =
      process.env.INTERNAL_API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:8080";
    const origin = rawApi.replace(/\/api(?:\/v1)?\/?$/, "").replace(/\/$/, "");
    return [
      {
        source: "/uploads/:path*",
        destination: `${origin}/uploads/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
