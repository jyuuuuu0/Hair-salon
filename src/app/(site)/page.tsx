"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { api } from "@/lib/api";
import type { Designer, Service, ServiceCategory, Settings } from "@/lib/types";
import { WEEKDAYS, duration, won } from "@/lib/format";
import { CATEGORY_PHOTO, DESIGNER_PHOTO, PHOTOS } from "@/lib/photos";
import { EASE, ImageReveal, LineReveal, Parallax, Photo, Reveal } from "@/components/motion";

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

function Hero({ settings }: { settings: Settings | null }) {
  return (
    <section className="relative mx-auto max-w-6xl px-5 pt-8 pb-20 md:px-8 md:pt-16 md:pb-28">
      <div className="grid items-end gap-12 md:grid-cols-[1.05fr_1fr] md:gap-16">
        <div className="relative z-10 min-w-0">
          <AnimatePresence>
            {settings?.noticeVisible && settings.notice && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="mb-8 inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-cream px-3.5 py-1.5 text-xs text-ink/80"
              >
                <span className="relative flex size-1.5 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
                </span>
                <span className="truncate">{settings.notice}</span>
              </motion.p>
            )}
          </AnimatePresence>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mb-6 text-[11px] font-medium tracking-[0.32em] text-mute"
          >
            SEONGSU, SEOUL — EST. 2019
          </motion.p>

          <LineReveal
            delay={0.25}
            className="font-serif text-[64px] leading-[0.92] font-normal tracking-[-0.02em] md:text-[104px]"
            lines={[
              "Hair, in its",
              <>
                own <em className="text-accent">grain.</em>
              </>,
            ]}
          />

          <Reveal delay={0.6} y={16}>
            <p className="mt-8 max-w-sm text-[15px] leading-[1.8] text-ink/70">
              머리카락에도 결이 있으니까. 모질과 얼굴형을 먼저 읽고, 손질하지 않아도 자연스럽게 떨어지는 머리를 만듭니다.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                href="/booking"
                className="group inline-flex h-14 items-center gap-3 rounded-full bg-ink pr-2 pl-7 text-[15px] font-medium text-paper"
              >
                지금 예약하기
                <span className="flex size-10 items-center justify-center rounded-full bg-paper text-ink transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:rotate-[-45deg]">
                  →
                </span>
              </Link>
              <Link href="/booking/check" className="px-4 text-sm text-ink/70 underline-offset-4 hover:text-ink hover:underline">
                예약 확인
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="relative">
          <ImageReveal delay={0.15} className="aspect-[4/5] rounded-[28px] md:rounded-[36px]">
            <Photo id={PHOTOS.heroStylist} alt="살롱에서 스타일링 중인 디자이너" priority sizes="(min-width:768px) 50vw, 100vw" />
          </ImageReveal>

          <motion.div
            initial={{ opacity: 0, y: 30, rotate: -4 }}
            animate={{ opacity: 1, y: 0, rotate: -4 }}
            transition={{ duration: 1.1, delay: 0.9, ease: EASE }}
            className="absolute -bottom-8 -left-4 w-[42%] md:-left-14"
          >
            <div className="relative aspect-square overflow-hidden rounded-2xl border-[6px] border-paper shadow-[0_30px_60px_-20px_rgba(27,25,22,.35)]">
              <Photo id={PHOTOS.scissors} alt="커트 디테일" sizes="240px" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 1.2, ease: EASE }}
            className="absolute top-5 right-5 rounded-2xl bg-paper/85 px-4 py-3 backdrop-blur-md"
          >
            <p className="font-serif text-3xl leading-none">4.9</p>
            <p className="mt-1 text-[10px] tracking-wide text-mute">방문 리뷰 1,240+</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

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
