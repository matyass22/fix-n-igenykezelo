import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === 'development';

// Content-Security-Policy. A script-src-ben szükség van az 'unsafe-inline'-ra, mert a Next
// beágyazott szkriptekkel adja át a szerveren renderelt adatot, és nonce-hoz a proxy.ts-t minden
// kérésre ki kellene terjeszteni. A külső forrásból betöltött szkriptet viszont így is tiltjuk,
// ami az adatkiszivárogtatás fő útja. Betűtípus: a next/font a Barlow-t magunkhoz tölti le,
// ezért nincs szükség a Google Fonts engedélyezésére.
// Fejlesztésben a Turbopack eval-t és websocketet használ a frissítéshez, ezért ott engedjük
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? ' ws: http://localhost:*' : ''}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  // A frame-ancestors mellett a régebbi böngészőknek
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Külső oldalra csak a származási hely megy ki, a teljes útvonal nem
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // Két év, aldomainekkel. A Vercel HTTPS-t ad, a HSTS a visszaminősítést zárja ki
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
