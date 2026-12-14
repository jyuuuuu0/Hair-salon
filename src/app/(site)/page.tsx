"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { api } from "@/lib/api";
import type { Designer, Service, ServiceCategory, Settings } from "@/lib/types";
import { WEEKDAYS, duration, won } from "@/lib/format";
import { CATEGORY_PHOTO, DESIGNER_PHOTO, PHOTOS } from "@/lib/photos";
import { EASE, LineReveal, Parallax, Photo, Reveal } from "@/components/motion";
import Hero from "@/components/Hero";

const CATEGORIES: { key: ServiceCategory; en: string }[] = [
  { key: "커트", en: "Cut" },
  { key: "펌", en: "Perm" },
  { key: "컬러", en: "Color" },
  { key: "케어", en: "Care" },
];

const EN_NAME: Record<string, string> = { d1: "Hangyeol", d2: "Seoyun", d3: "Dohyun" };

export default function HomePage() {
  const [services, setServices] = useState<Service[] | null>(null);
  const [designers, setDesigners] = useState<Designer[] | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    api.getServices().then(setServices);
    api.getDesigners().then(setDesigners);
    api.getSettings().then(setSettings);
  }, []);

  return (
    <>
      <Hero settings={settings} />
      <Marquee />
      <Philosophy />
      <Menu services={services} />
      <Designers designers={designers} />
      <ClosingCta />
      <Visit settings={settings} />
    </>
  );
}

/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */

function Marquee() {
  const words = ["Cut", "Perm", "Color", "Care", "Consult", "Styling"];
  const row = [...words, ...words];
  return (
    <div className="overflow-hidden border-y border-line py-6">
      <div className="animate-marquee flex w-max gap-10 whitespace-nowrap">
        {[...row, ...row].map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-serif text-4xl text-ink/80 italic md:text-5xl">
            {w}
            <span className="text-xl text-accent not-italic">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Philosophy() {
  const steps = [
    ["01", "결 진단", "모질 · 두피 · 얼굴형을 먼저 확인하고 원하는 스타일을 함께 정해요."],
    ["02", "맞춤 시술", "한 번에 한 분만. 담당 디자이너가 처음부터 끝까지 직접 시술해요."],
    ["03", "홈케어 가이드", "집에서도 같은 머리가 나오도록 드라이 방법과 제품을 알려드려요."],
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-36">
      <div className="grid gap-14 md:grid-cols-2 md:gap-20">
        <Parallax className="relative aspect-[4/5] rounded-[28px] md:order-2" amount={50}>
          <Photo id={PHOTOS.interiorArch} alt="아치형 창이 있는 살롱 내부" sizes="(min-width:768px) 50vw, 100vw" />
        </Parallax>
        <div className="md:order-1 md:pt-10">
          <Reveal>
            <p className="mb-5 text-[11px] font-medium tracking-[0.32em] text-mute">OUR WAY</p>
            <h2 className="text-[30px] leading-[1.35] font-semibold tracking-[-0.03em] md:text-[40px]">
              유행보다 오래가는,
              <br />
              <span className="font-serif text-[1.15em] font-normal italic">당신의 결</span>에 맞는 머리.
            </h2>
          </Reveal>
          <ul className="mt-14 border-t border-line">
            {steps.map(([n, t, d], i) => (
              <Reveal key={n} delay={i * 0.1} y={20}>
                <li className="group flex gap-6 border-b border-line py-7">
                  <span className="font-serif text-xl text-accent italic">{n}</span>
                  <div>
                    <p className="text-[17px] font-semibold">{t}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink/60">{d}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Menu({ services }: { services: Service[] | null }) {
  const [cat, setCat] = useState<ServiceCategory>("커트");
  const list = services?.filter((s) => s.category === cat) ?? [];
  const current = CATEGORIES.find((c) => c.key === cat)!;

  return (
    <section className="bg-cream">
      <div className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-36">
        <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-16">
          <div>
            <p className="mb-5 text-[11px] font-medium tracking-[0.32em] text-mute">MENU & PRICE</p>
            <h2 className="font-serif text-6xl leading-none md:text-7xl">Services</h2>
          </div>
          <div className="flex gap-1 rounded-full border border-line bg-paper p-1">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                onClick={() => setCat(c.key)}
                className="relative h-9 rounded-full px-4 text-[13px] font-medium"
              >
                {cat === c.key && (
                  <motion.span
                    layoutId="menu-pill"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span className={`relative z-10 transition-colors ${cat === c.key ? "text-paper" : "text-ink/60"}`}>{c.key}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] md:aspect-auto md:min-h-[440px]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={cat}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: EASE }}
              >
                <Photo id={CATEGORY_PHOTO[cat]} alt={`${cat} 시술`} sizes="(min-width:768px) 45vw, 100vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent" />
                <p className="absolute bottom-6 left-7 font-serif text-5xl text-paper italic">{current.en}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div>
            <AnimatePresence mode="wait">
              <motion.ul
                key={cat}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                variants={{ show: { transition: { staggerChildren: 0.06 } } }}
                className="border-t border-ink"
              >
                {(services ? list : [null, null, null]).map((s, i) => (
                  <motion.li
                    key={s?.id ?? i}
                    variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
                    className="group border-b border-line"
                  >
                    {s ? (
                      <Link href="/booking" className="flex items-baseline justify-between gap-6 py-6">
                        <div>
                          <p className="text-lg font-semibold transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-2">
                            {s.name}
                          </p>
                          <p className="mt-1.5 text-[13px] text-mute">
                            {s.description} · {duration(s.durationMin)}
                          </p>
                        </div>
                        <span className="tabular shrink-0 font-serif text-2xl">{won(s.price).replace("원", "")}<span className="ml-0.5 font-sans text-xs text-mute">원</span></span>
                      </Link>
                    ) : (
                      <div className="my-6 h-10 animate-pulse rounded-lg bg-mist" />
                    )}
                  </motion.li>
                ))}
              </motion.ul>
            </AnimatePresence>
            <p className="mt-6 text-xs text-mute">* 기장 · 모량에 따라 추가 비용이 있을 수 있어요. 가격표는 관리자 페이지에서 바로 수정돼요.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Designers({ designers }: { designers: Designer[] | null }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-36">
      <Reveal className="mb-12 md:mb-16">
        <p className="mb-5 text-[11px] font-medium tracking-[0.32em] text-mute">DESIGNERS</p>
        <h2 className="text-[30px] leading-[1.35] font-semibold tracking-[-0.03em] md:text-[40px]">
          처음부터 끝까지,
          <br />
          한 사람이 책임져요.
        </h2>
      </Reveal>

      <div className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
        {(designers ?? [null, null, null]).map((d, i) => (
          <Reveal key={d?.id ?? i} delay={i * 0.12} className="w-[76%] shrink-0 snap-start md:w-auto">
            {d ? (
              <Link href="/booking" className="group block">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[24px] bg-mist">
                  <div className="absolute inset-0 grayscale transition-all duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105 group-hover:grayscale-0">
                    <Photo id={DESIGNER_PHOTO[d.id]} alt={`${d.name} 디자이너`} sizes="(min-width:768px) 33vw, 76vw" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-transparent" />
                  <div className="absolute inset-x-6 bottom-6 text-paper">
                    <p className="font-serif text-4xl italic">{EN_NAME[d.id] ?? d.name}</p>
                    <p className="mt-1 text-sm text-paper/80">
                      {d.name} {d.role}
                    </p>
                  </div>
                  <span className="absolute top-5 right-5 flex size-10 translate-y-2 items-center justify-center rounded-full bg-paper text-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    →
                  </span>
                </div>
                <p className="mt-5 text-sm leading-relaxed text-ink/70">{d.intro}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {d.specialties.map((s) => (
                    <span key={s} className="rounded-full border border-line px-3 py-1 text-xs text-ink/70">
                      {s}
                    </span>
                  ))}
                </div>
              </Link>
            ) : (
              <div className="aspect-[3/4] animate-pulse rounded-[24px] bg-mist" />
            )}
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function ClosingCta() {
  return (
    <section className="px-3 md:px-6">
      <div className="relative h-[78vh] max-h-[720px] min-h-[480px] overflow-hidden rounded-[32px]">
        <Parallax className="grain absolute inset-0" amount={70}>
          <Photo id={PHOTOS.interiorWide} alt="결 헤어 매장 전경" sizes="100vw" />
          <div className="absolute inset-0 bg-ink/50" />
        </Parallax>
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-paper">
          <LineReveal
            as="h2"
            className="font-serif text-6xl leading-[0.95] md:text-8xl"
            lines={["Your chair", <em key="e">is ready.</em>]}
          />
          <Reveal delay={0.3} y={14}>
            <p className="mt-6 text-sm text-paper/80">원하는 디자이너, 원하는 시간으로 1분 만에 예약하세요.</p>
            <Link
              href="/booking"
              className="mt-10 inline-flex h-14 items-center rounded-full bg-paper px-8 text-[15px] font-medium text-ink transition hover:bg-sand"
            >
              예약하러 가기
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Visit({ settings }: { settings: Settings | null }) {
  const items = [
    ["Hours", "영업시간", settings ? `${settings.openTime} – ${settings.closeTime}` : "—"],
    [
      "Closed",
      "정기 휴무",
      settings
        ? settings.closedWeekdays.length
          ? `매주 ${settings.closedWeekdays.map((w) => WEEKDAYS[w]).join(", ")}요일`
          : "연중무휴"
        : "—",
    ],
    ["Location", "오시는 길", "성수역 3번 출구 도보 4분"],
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-32">
      <div className="grid gap-px overflow-hidden rounded-[24px] border border-line bg-line md:grid-cols-3">
        {items.map(([en, ko, v], i) => (
          <Reveal key={en} delay={i * 0.08} y={12} className="bg-paper p-8">
            <p className="font-serif text-2xl text-accent italic">{en}</p>
            <p className="mt-6 text-xs text-mute">{ko}</p>
            <p className="mt-1 text-lg font-semibold">{v}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
