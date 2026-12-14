"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Designer, Service, ServiceCategory, Settings } from "@/lib/types";
import { WEEKDAYS, duration, won } from "@/lib/format";
import { Skeleton } from "@/components/ui";

const CATEGORIES: ServiceCategory[] = ["커트", "펌", "컬러", "케어"];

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
      {/* Notice */}
      {settings?.noticeVisible && settings.notice && (
        <div className="animate-fade-up bg-accent text-white">
          <p className="mx-auto max-w-5xl px-5 py-2.5 text-center text-[13px] font-medium">
            {settings.notice}
          </p>
        </div>
      )}

      {/* Hero */}
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-5xl gap-10 px-5 pt-16 pb-14 md:grid-cols-[1.2fr_1fr] md:items-end md:pt-24 md:pb-20">
          <div>
            <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-neutral-400">SEONGSU · SINCE 2019</p>
            <h1 className="text-[44px] leading-[1.1] font-black tracking-tight md:text-7xl">
              머리카락에도
              <br />
              <span className="text-accent">결</span>이 있으니까.
            </h1>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-neutral-300">
              모질과 얼굴형을 먼저 읽고, 손질하지 않아도 자연스럽게 떨어지는 머리를 만듭니다.
            </p>
            <div className="mt-9 flex gap-2">
              <Link
                href="/booking"
                className="inline-flex h-13 items-center rounded-xl bg-white px-6 text-[15px] font-bold text-ink hover:bg-neutral-200"
              >
                지금 예약하기 →
              </Link>
              <Link
                href="/booking/check"
                className="inline-flex h-13 items-center rounded-xl border border-neutral-700 px-5 text-[15px] font-semibold hover:bg-neutral-900"
              >
                예약 확인
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-neutral-800 text-center">
            {[
              ["4.9", "평균 만족도"],
              ["3인", "전문 디자이너"],
              ["1:1", "프라이빗 좌석"],
            ].map(([n, l]) => (
              <div key={l} className="bg-ink px-2 py-6">
                <p className="text-2xl font-black">{n}</p>
                <p className="mt-1 text-[11px] text-neutral-400">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Designers */}
      <section className="mx-auto max-w-5xl px-5 py-16 md:py-24">
        <SectionTitle en="DESIGNERS" ko="디자이너" />
        <div className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:px-0">
          {designers
            ? designers.map((d, i) => (
                <article key={d.id} className="w-[78%] shrink-0 snap-start md:w-auto">
                  <div
                    className={`relative flex aspect-[4/5] items-end overflow-hidden rounded-2xl p-5 ${
                      ["bg-neutral-200", "bg-neutral-800", "bg-neutral-400"][i % 3]
                    }`}
                  >
                    <span
                      className={`absolute -top-6 -right-3 text-[180px] leading-none font-black ${
                        i % 3 === 1 ? "text-neutral-700" : "text-white/50"
                      }`}
                    >
                      {d.name[0]}
                    </span>
                    <div className={`relative ${i % 3 === 1 ? "text-white" : "text-ink"}`}>
                      <p className="text-xs font-semibold opacity-70">{d.role}</p>
                      <p className="text-2xl font-black">{d.name}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-neutral-700">{d.intro}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {d.specialties.map((s) => (
                      <span key={s} className="rounded-full border border-line px-2.5 py-1 text-xs">
                        #{s}
                      </span>
                    ))}
                  </div>
                </article>
              ))
            : [0, 1, 2].map((i) => <Skeleton key={i} className="aspect-[4/5] w-[78%] shrink-0 md:w-auto" />)}
        </div>
      </section>

      {/* Price */}
      <section className="bg-mist">
        <div className="mx-auto max-w-5xl px-5 py-16 md:py-24">
          <SectionTitle en="PRICE" ko="시술 가격표" />
          <div className="grid gap-x-14 gap-y-10 md:grid-cols-2">
            {CATEGORIES.map((cat) => (
              <div key={cat}>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-bold">
                  <span className="size-1.5 rounded-full bg-accent" />
                  {cat}
                </h3>
                <ul className="divide-y divide-line border-t border-ink">
                  {services
                    ? services
                        .filter((s) => s.category === cat)
                        .map((s) => (
                          <li key={s.id} className="flex items-start justify-between gap-4 py-4">
                            <div>
                              <p className="font-semibold">{s.name}</p>
                              <p className="mt-0.5 text-xs text-mute">
                                {s.description} · {duration(s.durationMin)}
                              </p>
                            </div>
                            <p className="shrink-0 font-bold">{won(s.price)}</p>
                          </li>
                        ))
                    : [0, 1].map((i) => <Skeleton key={i} className="my-3 h-10" />)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-8 text-xs text-mute">* 기장 · 모량에 따라 추가 비용이 발생할 수 있어요.</p>
        </div>
      </section>

      {/* Info */}
      <section className="mx-auto max-w-5xl px-5 py-16 md:py-24">
        <SectionTitle en="VISIT" ko="오시는 길 · 영업시간" />
        <dl className="grid gap-6 text-sm md:grid-cols-3">
          <div>
            <dt className="mb-1 text-xs font-semibold text-mute">영업시간</dt>
            <dd className="font-semibold">
              {settings ? `${settings.openTime} – ${settings.closeTime}` : "—"}
            </dd>
          </div>
          <div>
            <dt className="mb-1 text-xs font-semibold text-mute">정기 휴무</dt>
            <dd className="font-semibold">
              {settings
                ? settings.closedWeekdays.length
                  ? `매주 ${settings.closedWeekdays.map((w) => WEEKDAYS[w]).join(", ")}요일`
                  : "연중무휴"
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="mb-1 text-xs font-semibold text-mute">주소</dt>
            <dd className="font-semibold">성수역 3번 출구 도보 4분</dd>
          </div>
        </dl>
        <Link
          href="/booking"
          className="mt-12 flex h-16 items-center justify-between rounded-2xl bg-ink px-6 text-white hover:bg-neutral-800"
        >
          <span className="text-lg font-bold">원하는 시간, 지금 바로 예약</span>
          <span className="text-2xl">→</span>
        </Link>
      </section>
    </>
  );
}

function SectionTitle({ en, ko }: { en: string; ko: string }) {
  return (
    <div className="mb-8 flex items-end justify-between md:mb-10">
      <h2 className="text-2xl font-black md:text-3xl">{ko}</h2>
      <span className="text-[11px] font-semibold tracking-[0.3em] text-mute">{en}</span>
    </div>
  );
}
