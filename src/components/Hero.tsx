"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { api } from "@/lib/api";
import type { Designer, Settings } from "@/lib/types";
import { addDays, parseDate, today, weekdayOf } from "@/lib/format";
import { DESIGNER_PHOTO, PHOTOS } from "@/lib/photos";
import { EASE, Photo } from "@/components/motion";

interface NextSlot {
  designer: Designer;
  date: string;
  time: string;
}

const dayLabel = (d: string) => {
  if (d === today()) return "오늘";
  if (d === addDays(today(), 1)) return "내일";
  const dt = parseDate(d);
  return `${dt.getMonth() + 1}/${dt.getDate()}`;
};

/** 디자이너별 가장 빠른 예약 가능 시간 (mock API 조회) */
function useNextSlots() {
  const [slots, setSlots] = useState<NextSlot[] | null>(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      const [designers, settings] = await Promise.all([api.getDesigners(), api.getSettings()]);
      const days = Array.from({ length: 10 }, (_, i) => addDays(today(), i));
      const closed = (s: Settings, d: string, des: Designer) =>
        s.closedWeekdays.includes(weekdayOf(d)) || s.holidays.includes(d) || des.offWeekdays.includes(weekdayOf(d));
      const result = await Promise.all(
        designers.map(async (des) => {
          for (const d of days) {
            if (closed(settings, d, des)) continue;
            const ts = await api.getTimeSlots(des.id, d, 60);
            const first = ts.find((t) => t.available);
            if (first) return { designer: des, date: d, time: first.time };
          }
          return null;
        })
      );
      if (alive) setSlots(result.filter(Boolean) as NextSlot[]);
    })();
    return () => {
      alive = false;
    };
  }, []);
  return slots;
}

export default function Hero({ settings }: { settings: Settings | null }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const radius = useTransform(scrollYProgress, [0, 1], [28, 56]);
  const inset = useTransform(scrollYProgress, [0, 1], [0, 18]);
  const slots = useNextSlots();

  return (
    <section ref={ref} className="relative -mt-16 h-[100svh] min-h-[640px] p-2 md:p-3">
      <motion.div
        style={{ borderRadius: radius, marginLeft: inset, marginRight: inset }}
        className="relative h-full overflow-hidden bg-ink"
      >
        {/* Background photo */}
        <motion.div
          style={{ scale }}
          initial={{ opacity: 0, filter: "blur(12px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.6, ease: EASE }}
          className="absolute inset-0"
        >
          <div className="absolute inset-0 md:hidden">
            <Photo id={PHOTOS.heroStylist} alt="살롱에서 스타일링 중인 디자이너" priority sizes="100vw" />
          </div>
          <div className="absolute inset-0 hidden md:block">
            <Photo id={PHOTOS.blowdry} alt="드라이 중인 디자이너" priority sizes="100vw" />
          </div>
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/10 to-ink/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/55 via-transparent to-transparent" />
        <div className="grain absolute inset-0" />

        {/* Content */}
        <motion.div
          style={{ y: contentY, opacity: contentOpacity }}
          className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pt-24 pb-6 text-paper md:px-10 md:pb-10"
        >
          <AnimatePresence>
            {settings?.noticeVisible && settings.notice && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6, ease: EASE }}
                className="absolute top-24 left-5 max-w-[calc(100%-40px)] md:left-10"
              >
                <p className="flex items-center gap-2 rounded-full border border-paper/20 bg-paper/10 px-3.5 py-1.5 text-xs backdrop-blur-md">
                  <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-semibold text-ink">NOTICE</span>
                  <span className="truncate text-paper/90">{settings.notice}</span>
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid items-end gap-8 lg:grid-cols-[1fr_380px]">
            <div className="min-w-0">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
                className="mb-5 flex items-center gap-3 text-[11px] font-medium tracking-[0.3em] text-paper/70"
              >
                <span className="h-px w-8 bg-paper/50" />
                HAIR SALON · SEONGSU
              </motion.p>

              <h1 className="text-[clamp(52px,9.5vw,148px)] leading-[0.95] font-semibold tracking-[-0.055em]">
                {["머리카락에도", "결이 있으니까"].map((line, i) => (
                  <span key={i} className="block overflow-hidden pb-[0.06em]">
                    <motion.span
                      className="block"
                      initial={{ y: "105%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 1.1, delay: 0.5 + i * 0.12, ease: EASE }}
                    >
                      {i === 1 ? (
                        <>
                          <span className="text-sand">결</span>이 있으니까
                        </>
                      ) : (
                        line
                      )}
                    </motion.span>
                  </span>
                ))}
              </h1>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.9, ease: EASE }}
                className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4"
              >
                <Link
                  href="/booking"
                  className="group inline-flex h-14 items-center gap-3 rounded-full bg-paper pr-2 pl-7 text-[15px] font-semibold text-ink transition-colors hover:bg-sand"
                >
                  지금 예약하기
                  <span className="flex size-10 items-center justify-center rounded-full bg-ink text-paper transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:rotate-[-45deg]">
                    →
                  </span>
                </Link>
                <p className="max-w-[260px] text-[13px] leading-relaxed text-paper/70">
                  모질과 얼굴형을 먼저 읽고, 손질 없이도 자연스러운 머리를 만듭니다.
                </p>
              </motion.div>
            </div>

            {/* Glass quick-booking card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.1, ease: EASE }}
              className="hidden rounded-[26px] border border-paper/15 bg-paper/10 p-5 shadow-[0_20px_80px_-20px_rgba(0,0,0,.5)] backdrop-blur-2xl sm:block"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-semibold">가장 빠른 예약</p>
                <span className="flex items-center gap-1.5 text-[11px] text-paper/70">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                  </span>
                  실시간
                </span>
              </div>
              <ul className="space-y-1.5">
                {(slots ?? [null, null, null]).map((s, i) =>
                  s ? (
                    <motion.li
                      key={s.designer.id}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
                    >
                      <Link
                        href="/booking"
                        className="group flex items-center gap-3 rounded-2xl p-2 pr-3 transition-colors hover:bg-paper/10"
                      >
                        <span className="relative size-10 shrink-0 overflow-hidden rounded-full ring-1 ring-paper/30">
                          <Photo id={DESIGNER_PHOTO[s.designer.id]} alt={s.designer.name} sizes="40px" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">
                            {s.designer.name} <span className="text-xs font-normal text-paper/60">{s.designer.role}</span>
                          </span>
                          <span className="block truncate text-[11px] text-paper/60">{s.designer.specialties.join(" · ")}</span>
                        </span>
                        <span className="tabular rounded-full bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-transform group-hover:scale-105">
                          {dayLabel(s.date)} {s.time}
                        </span>
                      </Link>
                    </motion.li>
                  ) : (
                    <li key={i} className="flex items-center gap-3 p-2">
                      <span className="size-10 animate-pulse rounded-full bg-paper/15" />
                      <span className="h-3 flex-1 animate-pulse rounded bg-paper/15" />
                    </li>
                  )
                )}
              </ul>
              <div className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-paper/10 text-center">
                {[
                  ["4.9", "평균 평점"],
                  ["1,240+", "방문 리뷰"],
                  ["1:1", "프라이빗"],
                ].map(([n, l]) => (
                  <div key={l} className="bg-ink/10 px-2 py-3">
                    <p className="tabular text-[15px] font-semibold">{n}</p>
                    <p className="mt-0.5 text-[10px] text-paper/55">{l}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* bottom bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.4 }}
            className="mt-8 flex items-center justify-between border-t border-paper/15 pt-5 text-[11px] tracking-wide text-paper/60"
          >
            <span>{settings ? `OPEN ${settings.openTime} – ${settings.closeTime}` : " "}</span>
            <span className="flex items-center gap-2">
              SCROLL
              <span className="relative h-6 w-px overflow-hidden bg-paper/20">
                <motion.span
                  className="absolute inset-x-0 top-0 h-2 bg-paper"
                  animate={{ y: [-8, 24] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                />
              </span>
            </span>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
