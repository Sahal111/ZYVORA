// Skrip inline wajib 'unsafe-inline' karena Next.js tanpa nonce. form-action sengaja tidak diisi: login Google redirect dari form.
const dev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");

const headers = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

export default {
  poweredByHeader: false,
  // Halaman menu (dimuat di awal) disimpan browser 5 menit, lainnya 30 detik. Server action dengan revalidatePath tetap menyegarkannya.
  experimental: { staleTimes: { dynamic: 30, static: 300 } },
  headers: async () => [{ source: "/:path*", headers }],
};

