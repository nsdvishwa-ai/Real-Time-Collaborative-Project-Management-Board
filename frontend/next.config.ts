/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        // Add :path* so it forwards the exact route (e.g., /api/login goes to /login)
        destination: 'https://real-time-collaborative-project-3p73.onrender.com/:path*', 
      },
    ];
  },
};

module.exports = nextConfig; // Don't forget to export it!