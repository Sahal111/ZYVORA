// APIFY_TOKEN boleh berisi beberapa token dipisah koma (mis. punya dua anggota tim).
// Token berikutnya hanya dicoba bila yang sebelumnya ditolak (401/402/403: salah atau kredit habis), jadi tidak tertagih dua kali.
export async function fetchApify(tokens: string, url: string, init: RequestInit): Promise<Response> {
  const daftar = tokens.split(",").map((t) => t.trim()).filter(Boolean);
  for (let i = 0; ; i++) {
    const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${daftar[i]}` } });
    if (![401, 402, 403].includes(res.status) || i >= daftar.length - 1) return res;
    console.warn(`Apify menolak token ke-${i + 1} (${res.status}), mencoba token berikutnya.`);
  }
}
