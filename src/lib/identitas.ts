// "Email atau nomor HP" (DEC baru). Tanpa penyedia SMS, akun nomor HP disimpan di Supabase Auth
// memakai surel internal; domain .invalid dijamin tidak pernah bisa menerima surel.
const DOMAIN_HP = "@hp.zyvora.invalid";
const HP = /^(?:\+62|62|0)(8[1-9][0-9]{7,11})$/;

export function bacaIdentitas(input: string) {
  const teks = input.trim();
  const hp = teks.replace(/[\s-]/g, "").match(HP);
  if (hp) return { surel: `62${hp[1]}${DOMAIN_HP}`, hp: true };
  const surel = teks.toLowerCase();
  // Domain internal tidak boleh diketik langsung.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(surel) || surel.endsWith(DOMAIN_HP)) return null;
  return { surel, hp: false };
}

export function nomorDariSurel(surel: string) {
  return surel.endsWith(DOMAIN_HP) ? `0${surel.slice(2, -DOMAIN_HP.length)}` : "";
}
