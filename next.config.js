/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'i.scdn.co' }, // Spotify album art
    ],
  },
  async headers() {
    return [
      {
        // Allow the audience request page to be embedded in a Squarespace
        // Code Block iframe if you ever choose that route. Remove/tighten
        // this if you decide to go link/QR-only.
        source: '/e/:slug*',
        headers: [
          { key: 'X-Frame-Options', value: 'ALLOWALL' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self' https://*.squarespace.com https://*.djjerrck.com" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
