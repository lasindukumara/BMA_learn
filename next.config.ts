/** @type {import('next').NextConfig} */

const remoteHosts = [
  "res.cloudinary.com",
  "randomuser.me",
  "images.unsplash.com",
  "example.com",
  "**.mm.bing.net",
  "5.imimg.com",
  "m.media-amazon.com",
  "th.bing.com",
  "arcadiaquill.com",
];

const nextConfig = {
  images: {
    remotePatterns: remoteHosts.map((hostname) => ({ hostname })),
  },
};
module.exports = nextConfig;
