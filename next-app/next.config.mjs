/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    imageSizes: [32, 48, 64, 96, 128, 256, 288, 384, 480, 560],
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/tentang", destination: "/#tentang", permanent: true },
      { source: "/contact", destination: "/#kontak", permanent: true },
    ];
  },
};

export default nextConfig;
