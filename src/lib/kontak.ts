// Nomor untuk wa.me. Hanya seluler Indonesia (08.. / 628..); telepon rumah umumnya tidak punya WhatsApp.
export function nomorWa(phone: string | null | undefined) {
  const n = (phone ?? "").replace(/\D/g, "").replace(/^0/, "62");
  return /^628\d{7,11}$/.test(n) ? n : null;
}

export const tautanWa = (phone: string | null, pesan: string) => {
  const n = nomorWa(phone);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(pesan)}` : null;
};

// Panggil saat tombol diklik: tab yang dibuka setelah menunggu server diblokir browser.
export function siapkanTabWa() {
  const tab = window.open("", "_blank");
  if (tab) {
    tab.opener = null;
    tab.document.body.textContent = "Menyiapkan pesan WhatsApp…";
  }
  return (url: string | null | undefined) => (url ? tab?.location.replace(url) : tab?.close());
}

export const tautanEmail = (email: string | null, pesan: string) =>
  email ? `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Penawaran hasil panen")}&body=${encodeURIComponent(pesan)}` : null;
