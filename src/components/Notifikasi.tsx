"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type JenisNotif = "sukses" | "info" | "peringatan" | "galat" | "memuat";

type ItemToast = {
  id: number;
  jenis: JenisNotif;
  pesan: string;
  durasi: number;
};

type ToastApi = {
  sukses: (pesan: string, durasi?: number) => number;
  info: (pesan: string, durasi?: number) => number;
  peringatan: (pesan: string, durasi?: number) => number;
  galat: (pesan: string, durasi?: number) => number;
  memuat: (pesan: string) => number;
  tutup: (id: number) => void;
};

const DURASI_DEFAULT: Record<JenisNotif, number> = {
  sukses: 3500,
  info: 4000,
  peringatan: 6500,
  galat: 7000,
  memuat: 0,
};

const NOOP_API: ToastApi = {
  sukses: () => 0,
  info: () => 0,
  peringatan: () => 0,
  galat: () => 0,
  memuat: () => 0,
  tutup: () => {},
};

const ToastContext = createContext<ToastApi>(NOOP_API);

export function useToast(): ToastApi {
  return useContext(ToastContext);
}

const GAYA_TOAST: Record<
  JenisNotif,
  { borderColor: string; dotColor: string; barColor: string }
> = {
  sukses: {
    borderColor: "rgba(255, 255, 255, 0.08)",
    dotColor: "#57A530",
    barColor: "#57A530",
  },
  info: {
    borderColor: "rgba(255, 255, 255, 0.08)",
    dotColor: "#9BE08A",
    barColor: "#9BE08A",
  },
  peringatan: {
    borderColor: "rgba(242, 164, 19, 0.35)",
    dotColor: "#F2A413",
    barColor: "#F2A413",
  },
  galat: {
    borderColor: "rgba(224, 79, 71, 0.45)",
    dotColor: "#E04F47",
    barColor: "#E04F47",
  },
  memuat: {
    borderColor: "rgba(255, 255, 255, 0.12)",
    dotColor: "",
    barColor: "",
  },
};

function BarisToast({
  item,
  onTutup,
}: {
  item: ItemToast;
  onTutup: (id: number) => void;
}) {
  const [jeda, setJeda] = useState(false);
  const sisaRef = useRef(item.durasi);
  const mulaiRef = useRef<number>(0);

  useEffect(() => {
    if (item.durasi <= 0 || jeda) return;
    mulaiRef.current = Date.now();
    const timer = window.setTimeout(() => onTutup(item.id), sisaRef.current);
    return () => {
      window.clearTimeout(timer);
      const lewat = Date.now() - mulaiRef.current;
      sisaRef.current = Math.max(0, sisaRef.current - lewat);
    };
  }, [item.id, item.durasi, jeda, onTutup]);

  const g = GAYA_TOAST[item.jenis];
  const isAlert = item.jenis === "peringatan" || item.jenis === "galat";

  return (
    <div
      role={isAlert ? "alert" : "status"}
      aria-live={isAlert ? "assertive" : "polite"}
      onMouseEnter={() => setJeda(true)}
      onMouseLeave={() => setJeda(false)}
      className={`toast-enter pointer-events-auto relative flex max-w-[min(26rem,calc(100vw-2rem))] items-center gap-2.5 overflow-hidden rounded-2xl py-2.5 text-xs font-semibold leading-snug text-white sm:rounded-full ${isAlert ? "pl-4 pr-2.5" : "px-4"}`}
      style={{
        backgroundColor: "#161917",
        border: `1px solid ${g.borderColor}`,
        color: "#FFFFFF",
        boxShadow: "0 14px 34px rgba(22, 25, 23, 0.28)",
      }}
    >
      {item.jenis === "memuat" ? (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2"
          style={{
            borderColor: "rgba(255, 255, 255, 0.25)",
            borderTopColor: "#9BE08A",
          }}
        />
      ) : (
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: g.dotColor }}
        />
      )}

      <span className="min-w-0 break-words">{item.pesan}</span>

      {isAlert && (
        <button
          type="button"
          onClick={() => onTutup(item.id)}
          aria-label="Tutup notifikasi"
          className="ml-0.5 inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}

      {item.durasi > 0 && isAlert && (
        <span
          aria-hidden="true"
          className="toast-progress absolute bottom-0 left-0 h-[2px] w-full origin-left"
          style={{
            backgroundColor: g.barColor,
            animationDuration: `${item.durasi}ms`,
            animationPlayState: jeda ? "paused" : "running",
          }}
        />
      )}
    </div>
  );
}

// Memakai popover="manual" agar toast masuk Top Layer di atas <dialog>.showModal() & backdrop-blur sehingga tidak ikut blur.
function angkatKeAtas(el: HTMLDivElement | null) {
  if (!el || typeof el.showPopover !== "function") return;
  try {
    if (el.matches(":popover-open")) el.hidePopover();
    el.showPopover();
  } catch {
    // Abaikan jika browser belum mendukung Top Layer popover penuh.
  }
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [daftar, setDaftar] = useState<ItemToast[]>([]);
  const seqRef = useRef(1);
  const wadahRef = useRef<HTMLDivElement>(null);

  const tutup = useCallback((id: number) => {
    setDaftar((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const adaToast = daftar.length > 0;

  useEffect(() => {
    const el = wadahRef.current;
    if (!el || typeof el.showPopover !== "function") return;
    if (!adaToast) {
      try {
        if (el.matches(":popover-open")) el.hidePopover();
      } catch {
        // noop
      }
      return;
    }
    angkatKeAtas(el);
    // Bila ada <dialog open> baru muncul sesudah toast, promosikan ulang agar toast tetap paling atas & tajam.
    const pengamat = new MutationObserver((muts) => {
      const dialogBerubah = muts.some(
        (m) =>
          (m.type === "attributes" &&
            m.target instanceof HTMLDialogElement &&
            m.target.open) ||
          Array.from(m.addedNodes).some(
            (n) =>
              n instanceof HTMLDialogElement ||
              (n instanceof Element && n.querySelector("dialog[open]") !== null),
          ),
      );
      if (dialogBerubah) angkatKeAtas(wadahRef.current);
    });
    pengamat.observe(document.body, {
      attributes: true,
      attributeFilter: ["open"],
      childList: true,
      subtree: true,
    });
    return () => pengamat.disconnect();
  }, [adaToast]);

  const tambah = useCallback(
    (jenis: JenisNotif, pesan: string, durasi?: number) => {
      const id = seqRef.current++;
      const d = durasi ?? DURASI_DEFAULT[jenis];
      setDaftar((prev) => {
        const next = [...prev, { id, jenis, pesan, durasi: d }];
        return next.length > 3 ? next.slice(next.length - 3) : next;
      });
      return id;
    },
    [],
  );

  const api = useMemo<ToastApi>(
    () => ({
      sukses: (pesan, durasi) => tambah("sukses", pesan, durasi),
      info: (pesan, durasi) => tambah("info", pesan, durasi),
      peringatan: (pesan, durasi) => tambah("peringatan", pesan, durasi),
      galat: (pesan, durasi) => tambah("galat", pesan, durasi),
      memuat: (pesan) => tambah("memuat", pesan, 0),
      tutup,
    }),
    [tambah, tutup],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {adaToast && (
        <div
          ref={wadahRef}
          popover="manual"
          aria-label="Notifikasi"
          className="zyv-toast-layer print:hidden"
          style={{
            position: "fixed",
            top: "auto",
            margin: 0,
            padding: 0,
            border: 0,
            background: "transparent",
            overflow: "visible",
          }}
        >
          {daftar.map((item) => (
            <BarisToast key={item.id} item={item} onTutup={tutup} />
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

type VarianBanner = "sukses" | "info" | "peringatan" | "galat";

const GAYA_BANNER_TERANG: Record<
  VarianBanner,
  {
    bg: string;
    border: string;
    dot: string;
    iconBg: string;
    iconColor: string;
    bodyWithTitle: string;
    bodyOnly: string;
  }
> = {
  sukses: {
    bg: "#161917",
    border: "rgba(87, 165, 48, 0.35)",
    dot: "#57A530",
    iconBg: "#57A530",
    iconColor: "#FFFFFF",
    bodyWithTitle: "rgba(255, 255, 255, 0.78)",
    bodyOnly: "rgba(255, 255, 255, 0.94)",
  },
  info: {
    bg: "#161917",
    border: "rgba(255, 255, 255, 0.10)",
    dot: "#9BE08A",
    iconBg: "#3D8B40",
    iconColor: "#FFFFFF",
    bodyWithTitle: "rgba(255, 255, 255, 0.78)",
    bodyOnly: "rgba(255, 255, 255, 0.92)",
  },
  peringatan: {
    bg: "#161917",
    border: "rgba(242, 164, 19, 0.40)",
    dot: "#F2A413",
    iconBg: "#F2A413",
    iconColor: "#161917",
    bodyWithTitle: "rgba(255, 255, 255, 0.80)",
    bodyOnly: "rgba(255, 255, 255, 0.94)",
  },
  galat: {
    bg: "#161917",
    border: "rgba(224, 79, 71, 0.45)",
    dot: "#E04F47",
    iconBg: "#E04F47",
    iconColor: "#FFFFFF",
    bodyWithTitle: "rgba(255, 255, 255, 0.80)",
    bodyOnly: "rgba(255, 255, 255, 0.94)",
  },
};

const GAYA_BANNER_GELAP: Record<
  VarianBanner,
  {
    bg: string;
    border: string;
    dot: string;
    iconBg: string;
    iconColor: string;
    bodyWithTitle: string;
    bodyOnly: string;
  }
> = {
  sukses: {
    bg: "rgba(255, 255, 255, 0.06)",
    border: "rgba(87, 165, 48, 0.42)",
    dot: "#57A530",
    iconBg: "#57A530",
    iconColor: "#FFFFFF",
    bodyWithTitle: "rgba(255, 255, 255, 0.82)",
    bodyOnly: "rgba(255, 255, 255, 0.95)",
  },
  info: {
    bg: "rgba(255, 255, 255, 0.06)",
    border: "rgba(255, 255, 255, 0.16)",
    dot: "#9BE08A",
    iconBg: "rgba(255, 255, 255, 0.18)",
    iconColor: "#FFFFFF",
    bodyWithTitle: "rgba(255, 255, 255, 0.80)",
    bodyOnly: "rgba(255, 255, 255, 0.92)",
  },
  peringatan: {
    bg: "rgba(242, 164, 19, 0.10)",
    border: "rgba(242, 164, 19, 0.40)",
    dot: "#F2A413",
    iconBg: "#F2A413",
    iconColor: "#161917",
    bodyWithTitle: "rgba(255, 255, 255, 0.85)",
    bodyOnly: "#FCEBC2",
  },
  galat: {
    bg: "rgba(224, 79, 71, 0.14)",
    border: "rgba(224, 79, 71, 0.45)",
    dot: "#E04F47",
    iconBg: "#E04F47",
    iconColor: "#FFFFFF",
    bodyWithTitle: "rgba(255, 255, 255, 0.85)",
    bodyOnly: "rgba(255, 255, 255, 0.95)",
  },
};

function IkonBanner({ varian }: { varian: VarianBanner }) {
  if (varian === "sukses") {
    return (
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }
  if (varian === "peringatan") {
    return (
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    );
  }
  if (varian === "galat") {
    return (
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="12" y1="8" x2="12" y2="13" />
        <line x1="12" y1="16.5" x2="12.01" y2="16.5" />
      </svg>
    );
  }
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

export function BannerNotif({
  varian = "info",
  judul,
  gelap = false,
  ringkas = false,
  role,
  onTutup,
  className = "",
  children,
}: {
  varian?: VarianBanner;
  judul?: string;
  gelap?: boolean;
  ringkas?: boolean;
  role?: "alert" | "status";
  onTutup?: () => void;
  className?: string;
  children: ReactNode;
}) {
  const g = gelap ? GAYA_BANNER_GELAP[varian] : GAYA_BANNER_TERANG[varian];
  const r =
    role ?? (varian === "galat" || varian === "peringatan" ? "alert" : "status");

  return (
    <div
      role={r}
      className={`flex items-start gap-2.5 leading-snug text-white ${
        ringkas
          ? "rounded-xl px-3.5 py-2.5 text-[11px]"
          : "rounded-[16px] px-4 py-3 text-xs"
      } ${className}`}
      style={{
        backgroundColor: g.bg,
        border: `1px solid ${g.border}`,
        color: "#FFFFFF",
        boxShadow: gelap ? "none" : "0 8px 22px rgba(22, 25, 23, 0.14)",
      }}
    >
      {ringkas ? (
        <span
          aria-hidden="true"
          className="mt-1 h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: g.dot }}
        />
      ) : (
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: g.iconBg, color: g.iconColor }}
        >
          <IkonBanner varian={varian} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        {judul && (
          <p className="m-0 mb-0.5 font-rubik text-xs font-semibold leading-snug text-white">
            {judul}
          </p>
        )}
        <div
          className={`leading-relaxed [&_strong]:font-semibold [&_strong]:text-white ${
            judul ? "font-normal" : "font-medium"
          }`}
          style={{ color: judul ? g.bodyWithTitle : g.bodyOnly }}
        >
          {children}
        </div>
      </div>
      {onTutup && (
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup pesan"
          className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  );
}

export function IndikatorMemuat({
  label = "Memuat…",
  varian = "gelap",
  className = "",
}: {
  label?: string;
  varian?: "gelap" | "terang";
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold ${
        varian === "gelap"
          ? "border border-white/10 bg-[#161917] text-white shadow-[0_10px_28px_rgba(22,25,23,0.22)]"
          : "border border-[#E5E8E3] bg-white text-[#161917] shadow-[0_2px_10px_rgba(22,25,23,0.06)]"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 ${
          varian === "gelap"
            ? "border-white/25 border-t-[#9BE08A]"
            : "border-[#E5E8E3] border-t-[#3D8B40]"
        }`}
      />
      <span>{label}</span>
    </span>
  );
}
