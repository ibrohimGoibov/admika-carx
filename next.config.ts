/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: '157.180.29.248',
        port: '5505',
        pathname: '/**', 
      },
    ],
  },
};

module.exports = nextConfig;