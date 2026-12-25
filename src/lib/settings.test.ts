import { describe, expect, it } from "vitest";
import {
  gabungPengaturan,
  hanyaPerubahan,
} from "./settings";

const awal = {
  notif: { push: true, email: true, wa: true, quiet: "q", alerts: [true, true, true, false] },
  pref: {
    regions: "Garut, Jawa Barat",
    priority: "Onions (shallot)",
    minVol: "800 kg",
    buyer: "b",
    handover: "h",
    channel: "c",
    terms: "t",
  },
  privasi: { konfirmasi: true, kontak: true, lokasi: true },
};

describe("pengaturan sebagian", () => {
  it("hanya field yang diubah yang disimpan; nilai profil baru tetap dipakai untuk field lain", () => {
    expect(hanyaPerubahan(awal, awal)).toEqual({});
    const baru = {
      ...awal,
      notif: { ...awal.notif, push: false, alerts: [true, true, true, true] },
      pref: { ...awal.pref, regions: "Bandung" },
    };
    const ubah = hanyaPerubahan(baru, awal);
    expect(ubah).toEqual({
      notif: { push: false, alerts: [true, true, true, true] },
      pref: { regions: "Bandung" },
    });
    const profilBaru = {
      ...awal,
      pref: { ...awal.pref, regions: "Tasikmalaya", priority: "Chili (red, curly)" },
    };
    expect(gabungPengaturan(profilBaru, ubah)).toEqual({
      ...profilBaru,
      notif: { ...profilBaru.notif, push: false, alerts: [true, true, true, true] },
      pref: { ...profilBaru.pref, regions: "Bandung" },
    });
  });
});
