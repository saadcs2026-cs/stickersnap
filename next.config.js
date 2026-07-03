/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true, // Cloudflare Pages doesn't support the default Next.js image optimizer
  },
};

module.exports = nextConfig;
