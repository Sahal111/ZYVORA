# Aturan untuk AI Agent

## Produk
- Gerbang persetujuan ditegakkan di kode server, bukan di prompt. `send_offer` hanya jalan bila ada persetujuan dengan `params_hash` yang cocok.
- LLM tidak menulis SQL; argumen tool divalidasi `zod`; semua langkah masuk `agent_steps`.
- Loop agen ditulis sendiri. Jangan menambah framework agen.
- Pengiriman pesan otomatis tidak aktif. Mengaktifkannya butuh keputusan pemilik di [DECISIONS.md](docs/decisions/DECISIONS.md).
- Server memakai service role: setiap query milik pengguna wajib memeriksa kepemilikan.

## Kejujuran data
- Jangan mengarang angka, fitur, atau hasil uji.
- Harga data adalah harga eceran; angka asumsi wajib berlabel ASUMSI.
- Data sintetis diberi label `(dummy)`. Data pribadi nyata tidak boleh masuk repositori.

## Kerja
- Node.js 22. Jalankan `npx tsc --noEmit` dan `npm test` sebelum dan sesudah perubahan.
- Perubahan skema lewat migrasi baru; jangan mengubah migrasi lama.
- Setiap sesi yang memakai AI wajib dicatat di [docs/AI_USAGE.md](docs/AI_USAGE.md) (syarat lomba).
- Aturan lomba: [docs/COMPETITION.md](docs/COMPETITION.md).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
