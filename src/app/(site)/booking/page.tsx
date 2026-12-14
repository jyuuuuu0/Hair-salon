"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api, ApiError, type TimeSlot } from "@/lib/api";
import type { Designer, Reservation, Service, ServiceCategory } from "@/lib/types";
import {
  WEEKDAYS,
  addDays,
  duration,
  formatPhone,
  isValidPhone,
  parseDate,
  prettyDate,
  today,
  won,
} from "@/lib/format";
import { Button, Field, Skeleton, Spinner, inputCls } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { AnimatePresence, motion } from "motion/react";
import { EASE, Photo } from "@/components/motion";
import { DESIGNER_PHOTO, PHOTOS } from "@/lib/photos";

const STEPS = ["시술", "디자이너", "날짜·시간", "정보 입력"] as const;
const CATEGORIES: ServiceCategory[] = ["커트", "펌", "컬러", "케어"];
const DAYS_AHEAD = 21;

export default function BookingPage() {
  const toast = useToast();
  const [step, setStepRaw] = useState(0);
  const [dir, setDir] = useState(1);
  const setStep = (v: number | ((s: number) => number)) =>
    setStepRaw((prev) => {
      const next = typeof v === "function" ? v(prev) : v;
      setDir(next >= prev ? 1 : -1);
      return next;
    });

  const [services, setServices] = useState<Service[] | null>(null);
  const [designers, setDesigners] = useState<Designer[] | null>(null);

  const [service, setService] = useState<Service | null>(null);
  const [designer, setDesigner] = useState<Designer | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [memo, setMemo] = useState("");
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<Reservation | null>(null);

  useEffect(() => {
    api.getServices().then(setServices);
    api.getDesigners().then(setDesigners);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step, done]);

  const canNext = [!!service, !!designer, !!date && !!time, name.trim().length >= 2 && isValidPhone(phone) && agree][
    step
  ];

  const submit = async () => {
    if (!service || !designer || !date || !time) return;
    setSubmitting(true);
    try {
      const r = await api.createReservation({
        serviceId: service.id,
        designerId: designer.id,
        date,
        time,
        customerName: name.trim(),
        phone,
        memo: memo.trim(),
      });
      setDone(r);
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "예약에 실패했어요.", "error");
      if (e instanceof ApiError && e.status === 409) {
        setTime(null);
        setStep(2);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const onNext = () => {
    if (step === 3) {
      setTouched(true);
      if (canNext) submit();
      return;
    }
    if (canNext) setStep((s) => s + 1);
  };

  if (done && service && designer) {
    return <Complete reservation={done} service={service} designer={designer} />;
  }

  return (
    <div className="mx-auto max-w-xl px-5 pt-6 pb-36">
      <div className="relative mb-8 h-28 overflow-hidden rounded-3xl">
        <Photo id={PHOTOS.brush} alt="" sizes="600px" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 to-ink/10" />
        <div className="absolute inset-0 flex flex-col justify-center px-6 text-paper">
          <p className="font-serif text-3xl italic">Reservation</p>
          <p className="mt-1 text-xs text-paper/75">결 헤어 온라인 예약</p>
        </div>
      </div>
      {/* Progress */}
      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className={`-ml-2 rounded-lg px-2 py-1 text-sm text-mute hover:text-ink ${step === 0 ? "invisible" : ""}`}
          >
            ← 이전
          </button>
          <span className="text-xs font-semibold text-mute">
            {step + 1} / {STEPS.length}
          </span>
        </div>
        <div className="flex gap-1.5">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1">
              <div className={`h-1 rounded-full transition-colors ${i <= step ? "bg-ink" : "bg-line"}`} />
              <p className={`mt-2 text-[11px] font-semibold ${i === step ? "text-ink" : "text-mute"}`}>{s}</p>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" custom={dir}>
      <motion.div
        key={step}
        custom={dir}
        variants={{
          enter: (d: number) => ({ opacity: 0, x: d * 40 }),
          center: { opacity: 1, x: 0 },
          exit: (d: number) => ({ opacity: 0, x: d * -40 }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.45, ease: EASE }}
      >
        {step === 0 && (
          <StepService
            services={services}
            selected={service}
            onSelect={(s) => {
              setService(s);
              setTime(null);
            }}
          />
        )}
        {step === 1 && (
          <StepDesigner
            designers={designers}
            selected={designer}
            onSelect={(d) => {
              setDesigner(d);
              setDate(null);
              setTime(null);
            }}
          />
        )}
        {step === 2 && service && designer && (
          <StepDateTime
            service={service}
            designer={designer}
            date={date}
            time={time}
            onDate={(d) => {
              setDate(d);
              setTime(null);
            }}
            onTime={setTime}
          />
        )}
        {step === 3 && (
          <StepInfo
            {...{ name, setName, phone, setPhone, memo, setMemo, agree, setAgree, touched }}
            summary={{ service: service!, designer: designer!, date: date!, time: time! }}
          />
        )}
      </motion.div>
      </AnimatePresence>

      {/* Bottom CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center gap-3 px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          {service && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-mute">
                {service.name}
                {designer && ` · ${designer.name}`}
                {date && time && ` · ${parseDate(date).getMonth() + 1}/${parseDate(date).getDate()} ${time}`}
              </p>
              <p className="font-bold">{won(service.price)}</p>
            </div>
          )}
          <Button size="lg" className={service ? "w-40" : "w-full"} disabled={step < 3 && !canNext} loading={submitting} onClick={onNext}>
            {step === 3 ? "예약 요청하기" : "다음"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Step 1 ---------------- */
function StepService({
  services,
  selected,
  onSelect,
}: {
  services: Service[] | null;
  selected: Service | null;
  onSelect: (s: Service) => void;
}) {
  const [cat, setCat] = useState<ServiceCategory>(selected?.category ?? "커트");
  return (
    <>
      <StepTitle title="어떤 시술을 받으시나요?" sub="가격은 기본 기장 기준이에요." />
      <div className="mb-4 flex gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`h-9 rounded-full px-4 text-sm font-semibold transition ${
              cat === c ? "bg-ink text-paper" : "bg-mist text-ink/60 hover:bg-line"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {services
          ? services
              .filter((s) => s.category === cat)
              .map((s) => (
                <SelectCard key={s.id} active={selected?.id === s.id} onClick={() => onSelect(s)}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold">{s.name}</p>
                      <p className="mt-1 text-xs text-mute">
                        {s.description} · 약 {duration(s.durationMin)}
                      </p>
                    </div>
                    <p className="font-bold">{won(s.price)}</p>
                  </div>
                </SelectCard>
              ))
          : [0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}
      </div>
    </>
  );
}

/* ---------------- Step 2 ---------------- */
function StepDesigner({
  designers,
  selected,
  onSelect,
}: {
  designers: Designer[] | null;
  selected: Designer | null;
  onSelect: (d: Designer) => void;
}) {
  return (
    <>
      <StepTitle title="디자이너를 선택해 주세요" />
      <div className="space-y-2">
        {designers
          ? designers.map((d) => (
              <SelectCard key={d.id} active={selected?.id === d.id} onClick={() => onSelect(d)}>
                <div className="flex items-center gap-4">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-full bg-mist">
                    <Photo id={DESIGNER_PHOTO[d.id]} alt={d.name} sizes="64px" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold">
                      {d.name} <span className="text-xs font-medium opacity-60">{d.role}</span>
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs opacity-70">{d.intro}</p>
                    <p className="mt-1.5 text-[11px] opacity-60">
                      {d.specialties.map((s) => `#${s}`).join(" ")}
                      {d.offWeekdays.length > 0 && ` · ${d.offWeekdays.map((w) => WEEKDAYS[w]).join("")} 휴무`}
                    </p>
                  </div>
                </div>
              </SelectCard>
            ))
          : [0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}
      </div>
    </>
  );
}

/* ---------------- Step 3 ---------------- */
function StepDateTime({
  service,
  designer,
  date,
  time,
  onDate,
  onTime,
}: {
  service: Service;
  designer: Designer;
  date: string | null;
  time: string | null;
  onDate: (d: string) => void;
  onTime: (t: string) => void;
}) {
  const dates = useMemo(() => Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today(), i)), []);
  const [closed, setClosed] = useState<string[] | null>(null);
  const [slots, setSlots] = useState<TimeSlot[] | null>(null);

  useEffect(() => {
    api.getClosedDates(designer.id, dates).then((c) => {
      setClosed(c);
      if (!date) {
        const first = dates.find((d) => !c.includes(d));
        if (first) onDate(first);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designer.id]);

  useEffect(() => {
    if (!date) return;
    setSlots(null);
    let alive = true;
    api.getTimeSlots(designer.id, date, service.durationMin).then((s) => alive && setSlots(s));
    return () => {
      alive = false;
    };
  }, [date, designer.id, service.durationMin]);

  const am = slots?.filter((s) => Number(s.time.slice(0, 2)) < 12) ?? [];
  const pm = slots?.filter((s) => Number(s.time.slice(0, 2)) >= 12) ?? [];
  const availableCount = slots?.filter((s) => s.available).length ?? 0;

  return (
    <>
      <StepTitle title="언제 방문하시나요?" sub={`${designer.name} ${designer.role} · ${service.name} (약 ${duration(service.durationMin)})`} />

      <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-1">
        {dates.map((d) => {
          const dt = parseDate(d);
          const off = closed?.includes(d);
          const active = d === date;
          const wd = dt.getDay();
          return (
            <button
              key={d}
              disabled={!closed || off}
              onClick={() => onDate(d)}
              className={`flex h-[74px] w-14 shrink-0 flex-col items-center justify-center rounded-2xl border text-sm transition ${
                active
                  ? "border-ink bg-ink text-paper"
                  : off
                    ? "border-transparent bg-mist text-sand"
                    : "border-line hover:border-ink"
              }`}
            >
              <span
                className={`text-[11px] font-medium ${
                  active ? "text-sand" : off ? "" : wd === 0 ? "text-accent" : "text-mute"
                }`}
              >
                {d === today() ? "오늘" : WEEKDAYS[wd]}
              </span>
              <span className="mt-0.5 text-lg font-bold">{dt.getDate()}</span>
              {off && <span className="text-[10px]">휴무</span>}
            </button>
          );
        })}
      </div>

      {date && (
        <div>
          <div className="mb-4 flex items-baseline justify-between">
            <p className="font-bold">{prettyDate(date)}</p>
            {slots && (
              <p className="text-xs text-mute">
                예약 가능 <b className="text-ink">{availableCount}</b>개
              </p>
            )}
          </div>
          {!slots ? (
            <div className="flex h-40 items-center justify-center text-mute">
              <Spinner />
            </div>
          ) : availableCount === 0 ? (
            <div className="rounded-2xl bg-mist px-5 py-10 text-center text-sm text-mute">
              이 날은 예약이 모두 찼어요.
              <br />
              다른 날짜를 선택해 주세요.
            </div>
          ) : (
            <div className="space-y-6">
              {[
                ["오전", am],
                ["오후", pm],
              ].map(
                ([label, list]) =>
                  (list as TimeSlot[]).length > 0 && (
                    <div key={label as string}>
                      <p className="mb-2 text-xs font-semibold text-mute">{label as string}</p>
                      <div className="grid grid-cols-4 gap-2">
                        {(list as TimeSlot[]).map((s) => (
                          <button
                            key={s.time}
                            disabled={!s.available}
                            onClick={() => onTime(s.time)}
                            className={`relative h-11 rounded-2xl border text-sm font-semibold transition ${
                              time === s.time
                                ? "border-ink bg-ink text-paper"
                                : s.available
                                  ? "border-line hover:border-ink"
                                  : "border-transparent bg-mist text-sand"
                            }`}
                          >
                            <span className={s.reason === "booked" ? "line-through" : ""}>{s.time}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )
              )}
              <p className="flex items-center gap-3 text-[11px] text-mute">
                <span className="flex items-center gap-1">
                  <span className="size-3 rounded border border-line" /> 가능
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-3 rounded bg-mist" /> 예약 마감 · 시술 시간 부족
                </span>
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
}

/* ---------------- Step 4 ---------------- */
function StepInfo(props: {
  name: string;
  setName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  memo: string;
  setMemo: (v: string) => void;
  agree: boolean;
  setAgree: (v: boolean) => void;
  touched: boolean;
  summary: { service: Service; designer: Designer; date: string; time: string };
}) {
  const { name, setName, phone, setPhone, memo, setMemo, agree, setAgree, touched, summary } = props;
  return (
    <>
      <StepTitle title="예약자 정보를 입력해 주세요" sub="예약 확인 시 연락처가 필요해요." />

      <div className="mb-8 rounded-2xl bg-mist p-5 text-sm">
        <Row k="시술" v={`${summary.service.name} · ${won(summary.service.price)}`} />
        <Row k="디자이너" v={`${summary.designer.name} ${summary.designer.role}`} />
        <Row k="일시" v={`${prettyDate(summary.date)} ${summary.time}`} />
      </div>

      <div className="space-y-5">
        <Field label="이름" error={touched && name.trim().length < 2 ? "이름을 2자 이상 입력해 주세요." : undefined}>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="홍길동" maxLength={20} />
        </Field>
        <Field
          label="연락처"
          error={touched && !isValidPhone(phone) ? "올바른 휴대폰 번호를 입력해 주세요." : undefined}
          hint="예약 확인 · 변경 안내에 사용돼요."
        >
          <input
            className={inputCls}
            value={phone}
            onChange={(e) => setPhone(formatPhone(e.target.value))}
            placeholder="010-0000-0000"
            inputMode="numeric"
          />
        </Field>
        <Field label="요청사항 (선택)">
          <textarea
            className={`${inputCls} h-24 resize-none py-3`}
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="원하는 스타일이나 참고할 내용을 적어 주세요."
            maxLength={200}
          />
        </Field>
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line p-4">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 accent-ink" />
          <span className="text-sm">
            <b>[필수]</b> 예약을 위한 개인정보 수집 · 이용에 동의합니다.
            <span className="mt-1 block text-xs text-mute">수집 항목: 이름, 연락처 · 보유 기간: 방문 후 1년</span>
            {touched && !agree && <span className="mt-1 block text-xs text-accent">동의가 필요해요.</span>}
          </span>
        </label>
      </div>
    </>
  );
}

/* ---------------- Complete ---------------- */
function Complete({ reservation: r, service, designer }: { reservation: Reservation; service: Service; designer: Designer }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="mx-auto max-w-xl px-5 pt-14 pb-20">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
        className="mb-6 flex size-16 items-center justify-center rounded-full bg-ink text-paper"
      >
        <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.35, ease: "easeOut" }} />
        </svg>
      </motion.div>
      <h1 className="text-2xl font-semibold leading-snug">
        예약 요청이
        <br />
        접수되었어요
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        매장에서 확인 후 확정되면 알려드릴게요.
        <br />
        예약 상태는 연락처로 언제든 확인할 수 있어요.
      </p>

      <div className="mt-8 overflow-hidden rounded-2xl border border-line">
        <div className="flex items-center justify-between bg-ink px-5 py-3 text-paper">
          <span className="text-xs text-mute">예약 번호</span>
          <span className="font-mono font-bold tracking-wider">{r.id}</span>
        </div>
        <div className="p-5 text-sm">
          <Row k="일시" v={`${prettyDate(r.date)} ${r.time}`} />
          <Row k="시술" v={`${service.name} (약 ${duration(service.durationMin)})`} />
          <Row k="디자이너" v={`${designer.name} ${designer.role}`} />
          <Row k="예약자" v={`${r.customerName} · ${r.phone}`} />
          <Row k="예상 금액" v={won(service.price)} strong />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2">
        <Link href={`/booking/check?phone=${encodeURIComponent(r.phone)}`} className="flex h-12 items-center justify-center rounded-full border border-ink text-sm font-medium">
          예약 확인하기
        </Link>
        <Link href="/" className="flex h-12 items-center justify-center rounded-full bg-ink text-sm font-medium text-paper">
          홈으로
        </Link>
      </div>
    </motion.div>
  );
}

/* ---------------- bits ---------------- */
function StepTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-[22px] font-semibold">{title}</h1>
      {sub && <p className="mt-1.5 text-sm text-mute">{sub}</p>}
    </div>
  );
}

function SelectCard({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`block w-full rounded-2xl border p-5 text-left transition ${
        active ? "border-ink bg-ink text-paper" : "border-line hover:border-sand"
      }`}
    >
      {children}
    </button>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <span className="shrink-0 text-mute">{k}</span>
      <span className={`text-right ${strong ? "font-semibold" : "font-semibold"}`}>{v}</span>
    </div>
  );
}
