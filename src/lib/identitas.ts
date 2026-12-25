// "Email atau nomor HP". Akun nomor HP baru memakai phone auth + OTP; akun lama memakai surel internal; domain .invalid dijamin tidak pernah bisa menerima surel.
const DOMAIN_HP = "@hp.zyvora.invalid";
const HP = /^(?:\+62|62|0)(8[1-9][0-9]{7,11})$/;

export function bacaIdentitas(input: string) {
  const teks = input.trim();
  const hp = teks.replace(/[\s-]/g, "").match(HP);
  if (hp) return { surel: `62${hp[1]}${DOMAIN_HP}`, telepon: `62${hp[1]}`, hp: true as const };
  const surel = teks.toLowerCase();
  // Domain internal tidak boleh diketik langsung.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(surel) || surel.endsWith(DOMAIN_HP)) return null;
  return { surel, hp: false as const };
}

export function nomorDariSurel(surel: string) {
  return surel.endsWith(DOMAIN_HP) ? `0${surel.slice(2, -DOMAIN_HP.length)}` : "";
}
