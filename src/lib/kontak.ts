// Nomor untuk wa.me. Hanya seluler Indonesia (08.. / 628..); telepon rumah umumnya tidak punya WhatsApp.
export function nomorWa(phone: string | null | undefined) {
  const n = (phone ?? "").replace(/\D/g, "").replace(/^0/, "62");
  return /^628\d{7,11}$/.test(n) ? n : null;
}

export const tautanWa = (phone: string | null, pesan: string) => {
  const n = nomorWa(phone);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(pesan)}` : null;
};

// Langsung ke jendela tulis Gmail di browser; petani tetap menekan kirim sendiri.
export const tautanEmail = (email: string | null, pesan: string) =>
  email ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent("Penawaran hasil panen")}&body=${encodeURIComponent(pesan)}` : null;

// Lewat mana pesan bisa dikirim; dipakai agen supaya tidak menyuruh WhatsApp ke telepon kantor.
export const kirimLewat = (phone: string | null, email: string | null) =>
  [nomorWa(phone) && "WhatsApp", email && "email"].filter(Boolean).join(" atau ") || "telepon saja (bukan nomor HP, tidak ada email)";
