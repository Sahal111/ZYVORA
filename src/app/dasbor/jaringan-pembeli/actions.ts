"use server";

import { revalidatePath } from "next/cache";
import { cariProspek, drafPenawaranProspek, simpanDrafProspek, simpanKontakProspek, ubahPenawaranProspek, setujuiPenawaranProspek, tandaiTerkirimProspek, konfirmasiKebutuhanProspek, tambahProspek, ubahStatusProspek } from "@/lib/prospek";
import { drafAgen, setujuiDrafAgen } from "@/agent/dariHalaman";
import { decideApproval } from "@/agent/approvals";
import { modelAgen } from "@/api/instance";
import { requireFarmer } from "../../session";

export async function simpanProspek(form: FormData) {
  const petani = await requireFarmer();
  const hasil = await tambahProspek(petani.id, Object.fromEntries(form));
  if (hasil.ok && !hasil.baru) return { ok: false as const, galat: "Prospek dengan nama dan lokasi ini sudah ada." };
  if (hasil.ok) revalidatePath("/dasbor/jaringan-pembeli");
  return hasil;
}

export async function cariDiInternet(komoditas: string) {
  const petani = await requireFarmer();
  const hasil = await cariProspek(petani.id, petani.admin2, String(komoditas).slice(0, 80));
  if (hasil.ok) revalidatePath("/dasbor/jaringan-pembeli");
  return hasil;
}

export async function ubahStatus(id: number, status: string) {
  const petani = await requireFarmer();
  const hasil = await ubahStatusProspek(petani.id, Number(id), String(status));
  if (hasil.ok) segarkan();
  return hasil;
}

export async function konfirmasiKebutuhan(id: number, form: FormData) {
  const petani = await requireFarmer();
  const hasil = await konfirmasiKebutuhanProspek(petani.id, Number(id), Object.fromEntries(form));
  if (hasil.ok) revalidatePath("/dasbor/jaringan-pembeli");
  return hasil;
}

export async function drafPenawaran(id: number, nilai: { volume_kg: string; price_per_kg: string }) {
  const petani = await requireFarmer();
  return drafPenawaranProspek(petani.id, Number(id), petani.name.replace(/\s*\(.*\)$/, ""), nilai);
}

// Penawaran tampil di dua halaman.
function segarkan() {
  revalidatePath("/dasbor/jaringan-pembeli");
  revalidatePath("/dasbor/penawaran");
}

// Dipanggil hanya dari tombol persetujuan petani. Belum mengirim pesan.
export async function setujuiPenawaran(id: number, pesan: string, nilai?: { volume_kg: string; price_per_kg: string }, offerId?: number) {
  const petani = await requireFarmer();
  const draf = await drafAgen(petani.id, offerId ? { id: Number(offerId) } : { prospect_id: Number(id) });
  const hasil = draf
    ? await setujuiDrafAgen(petani.id, draf, String(pesan), nilai, modelAgen())
    : await setujuiPenawaranProspek(petani.id, Number(id), String(pesan), nilai, offerId && Number(offerId));
  if (hasil.ok || draf) segarkan();
  return hasil;
}

// Dipanggil setelah petani benar-benar mengirim pesan lewat WhatsApp/email.
export async function tandaiTerkirim(id: number) {
  const petani = await requireFarmer();
  const hasil = await tandaiTerkirimProspek(petani.id, Number(id));
  if (hasil.ok) segarkan();
  return hasil;
}

export async function simpanDrafPenawaran(id: number, pesan: string, nilai?: { volume_kg: string; price_per_kg: string }, offerId?: number) {
  const petani = await requireFarmer();
  // Menyimpan ulang draf agen membuat isinya beda dari yang dimintakan persetujuan.
  if (await drafAgen(petani.id, offerId ? { id: Number(offerId) } : { prospect_id: Number(id) }))
    return { ok: false as const, galat: "Draf agen tidak bisa disimpan ulang. Langsung setujui atau tolak." };
  const hasil = await simpanDrafProspek(petani.id, Number(id), String(pesan), nilai, offerId && Number(offerId));
  if (hasil.ok) segarkan();
  return hasil;
}

export async function ubahPenawaran(id: number, ke: string, balasan?: FormData) {
  const petani = await requireFarmer();
  const draf = ke === "ditolak" ? await drafAgen(petani.id, { id: Number(id) }) : null;
  // Sama seperti menolak di kartu agen: penawaran dan run ikut ditolak.
  const hasil = draf
    ? await decideApproval(draf.approval.id, { decision: "reject" }).then(() => ({ ok: true as const }))
    : await ubahPenawaranProspek(petani.id, Number(id), String(ke), balasan && Object.fromEntries(balasan));
  if (hasil.ok) segarkan();
  return hasil;
}

export async function simpanKontak(id: number, form: FormData) {
  const petani = await requireFarmer();
  const hasil = await simpanKontakProspek(petani.id, Number(id), Object.fromEntries(form));
  if (hasil.ok) segarkan();
  return hasil;
}
