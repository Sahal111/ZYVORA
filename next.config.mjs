const headers = [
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

