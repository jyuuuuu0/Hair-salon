"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex items-baseline gap-2 ${light ? "text-paper" : "text-ink"}`}>
      <span className="font-serif text-[26px] leading-none tracking-tight italic">Gyeol</span>
      <span className={`text-[10px] font-medium tracking-[0.3em] ${light ? "text-paper/60" : "text-mute"}`}>HAIR</span>
    </span>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const solid = !isHome || scrolled;
  const light = !solid;

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed inset-x-0 top-0 z-40 transition-[background,border-color,backdrop-filter] duration-500 ${
        solid ? "border-b border-line/70 bg-paper/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-10">
        <Link href="/" aria-label="홈">
          <Logo light={light} />
        </Link>
        <nav className="flex items-center gap-1 text-[13px] font-medium">
          <Link href="/booking/check" className={`rounded-full px-3.5 py-2 transition ${light ? "text-paper/80 hover:text-paper" : "text-ink/70 hover:text-ink"}`}>
            예약 확인
          </Link>
          <Link
            href="/booking"
            className={`group relative overflow-hidden rounded-full px-4 py-2 transition-colors duration-500 ${light ? "bg-paper text-ink hover:text-paper" : "bg-ink text-paper"}`}
          >
            <span className="relative z-10">예약하기</span>
            <span className="absolute inset-0 translate-y-full rounded-full bg-accent transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0" />
          </Link>
        </nav>
      </div>
    </motion.header>
  );
}
