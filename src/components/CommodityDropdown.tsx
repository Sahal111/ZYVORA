"use client";

import { useEffect, useRef } from "react";

export type CommodityOption = {
  value: string;
  label: string;
  priceText: string;
  dotClass: string;
};

export function CommodityDropdown({
  idPrefix,
  ariaLabel,
  popoverTitle,
  badgeText,
  options,
  value,
  open,
  onOpenChange,
  onSelect,
  fullWidthMobile = false,
  fullWidthPopoverMobile = false,
}: {
  idPrefix: string;
  ariaLabel: string;
  popoverTitle: string;
  badgeText: string;
  options: CommodityOption[];
  value: string;
  open: boolean;
  onOpenChange: (next: boolean) => void;
  onSelect: (val: string) => void;
  fullWidthMobile?: boolean;
  fullWidthPopoverMobile?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div
      ref={wrapRef}
      id={`${idPrefix}-dropdown`}
      className={`relative min-w-0 ${fullWidthMobile ? "flex-1 sm:flex-none" : ""}`}
    >
      <button
        type="button"
        id={`${idPrefix}-btn`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${idPrefix}-popover`}
        aria-label={ariaLabel}
        onClick={(e) => {
          e.stopPropagation();
          onOpenChange(!open);
        }}
        className={`group inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full bg-white py-1 pl-1 pr-2 text-[11px] font-semibold text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#E5E8E3] transition-all duration-200 hover:ring-[#3D8B40]/45 focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/25 sm:gap-2 sm:pl-1.5 sm:pr-3 sm:text-xs ${
          fullWidthMobile ? "w-full justify-between sm:w-auto sm:justify-start" : ""
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EBF5E9] text-[#3D8B40] transition-colors duration-200 group-hover:bg-[#3D8B40] group-hover:text-white sm:h-6 sm:w-6"
            aria-hidden="true"
          >
            <svg
              className="h-2.5 w-2.5 sm:h-3 sm:w-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
          </span>
          <span className="truncate">{current?.label ?? "Pilih komoditas"}</span>
        </span>
        <svg
          className={`h-3 w-3 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#27642A] sm:h-3.5 sm:w-3.5 ${open ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div
          id={`${idPrefix}-popover`}
          role="listbox"
          aria-label={ariaLabel}
          className={`dasbor-drawer-enter absolute left-0 top-full z-50 mt-2 rounded-[20px] border border-[#E5E8E3] bg-white p-3 shadow-[0_16px_36px_rgba(23,25,24,0.12),0_2px_8px_rgba(23,25,24,0.04)] ${
            fullWidthPopoverMobile
              ? "right-0 sm:right-auto sm:w-[300px]"
              : "w-[290px] max-w-[calc(100vw-2.5rem)] sm:w-[300px]"
          }`}
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#E5E8E3] pb-2">
            <span className="font-rubik text-xs font-bold text-[#161917]">
              {popoverTitle}
            </span>
            <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#EBF5E9] px-2 py-0.5 text-[10px] font-semibold text-[#27642A]">
              {badgeText}
            </span>
          </div>

          <div className="stock-scroll flex max-h-[280px] flex-col gap-0.5 overflow-y-auto pr-0.5">
            {options.length > 0 ? (
              options.map((opt) => {
                const isSel = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSel}
                    onClick={() => {
                      onSelect(opt.value);
                      onOpenChange(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors duration-[180ms] ${
                      isSel
                        ? "bg-[#EBF5E9] font-semibold text-[#27642A] ring-1 ring-inset ring-[#3D8B40]/25"
                        : "text-[#161917] hover:bg-[#F6F8F5]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${opt.dotClass}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{opt.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 tabular-nums">
                      <span
                        className={`text-[11px] ${isSel ? "font-semibold text-[#27642A]" : "text-[#525652]"}`}
                      >
                        {opt.priceText}
                      </span>
                      {isSel && (
                        <svg
                          className="h-3.5 w-3.5 shrink-0 text-[#3D8B40]"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="py-6 text-center text-[11px] text-[#525652]">
                Belum ada komoditas tersedia
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
