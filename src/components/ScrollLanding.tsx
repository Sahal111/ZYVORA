"use client";

import { useEffect, useRef } from "react";

// Orkestrasi gerak scroll landing page (tanpa dependensi eksternal):
// 1) bilah progres tipis di tepi atas layar, 2) parallax halus latar hero,
// 3) reveal bertahap lewat IntersectionObserver (aman tanpa JS & hormati prefers-reduced-motion).
export function ScrollLanding() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (kurangiGerak) return;

    const root = document.documentElement;
    root.setAttribute("data-motion-ready", "true");

    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    const tampilkan = (el: HTMLElement) => {
      el.classList.add("is-revealed");
    };

    // Segera buka elemen yang sudah berada di atas/dalam viewport (mis. tautan hash /#faq).
    const vh = window.innerHeight;
    const tertunda: HTMLElement[] = [];
    for (const el of targets) {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.96) tampilkan(el);
      else tertunda.push(el);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          tampilkan(el);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -48px 0px" },
    );
    for (const el of tertunda) observer.observe(el);

    // Bilah progres scroll + parallax lembut pada foto latar hero via rAF.
    const heroImg = document.querySelector<HTMLElement>("[data-parallax-hero]");
    let raf = 0;

    const perbaruiScroll = () => {
      raf = 0;
      const y = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const p = Math.min(1, Math.max(0, y / maxScroll));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      if (heroImg && y < window.innerHeight * 1.2) {
        const shift = Math.min(64, y * 0.11);
        heroImg.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.06)`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(perbaruiScroll);
    };

    perbaruiScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
      root.removeAttribute("data-motion-ready");
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#3D8B40] via-[#4CA64F] to-[#9BE08A] will-change-transform motion-reduce:hidden"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
