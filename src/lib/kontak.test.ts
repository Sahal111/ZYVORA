import { expect, it, vi } from "vitest";
import { nomorWa, siapkanTabWa } from "./kontak";

it("hanya menerima nomor seluler Indonesia", () => {
  expect(nomorWa("+62 812-3456-7890")).toBe("6281234567890");
  expect(nomorWa("0812 3456 7890")).toBe("6281234567890");
  expect(nomorWa("(0251) 8321234")).toBeNull();
  expect(nomorWa(null)).toBeNull();
});

it("tab diarahkan ke WhatsApp, atau ditutup bila tidak ada tautan", () => {
  const tab = { opener: {}, document: { body: {} }, location: { replace: vi.fn() }, close: vi.fn() };
  vi.stubGlobal("window", { open: () => tab });
  siapkanTabWa()("https://wa.me/628123456789");
  expect(tab.location.replace).toHaveBeenCalledWith("https://wa.me/628123456789");
  expect(tab.close).not.toHaveBeenCalled();
  siapkanTabWa()(null);
  expect(tab.close).toHaveBeenCalled();
  vi.unstubAllGlobals();
});
