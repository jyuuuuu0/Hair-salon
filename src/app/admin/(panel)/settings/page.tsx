"use client";

import { useEffect, useState } from "react";
import { adminApi, api, ApiError } from "@/lib/api";
import type { Settings } from "@/lib/types";
import { WEEKDAYS, prettyDate, today } from "@/lib/format";
import { Button, Skeleton } from "@/components/ui";
import { useToast } from "@/components/Toast";

export default function AdminSettingsPage() {
  const toast = useToast();
  const [original, setOriginal] = useState<Settings | null>(null);
  const [form, setForm] = useState<Settings | null>(null);
  const [newHoliday, setNewHoliday] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getSettings().then((s) => {
      setOriginal(s);
      setForm(s);
    });
  }, []);

  if (!form || !original) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-52" />
        <Skeleton className="h-52" />
      </div>
    );
  }

  const dirty = JSON.stringify(original) !== JSON.stringify(form);
  const set = (patch: Partial<Settings>) => setForm({ ...form, ...patch });

  const addHoliday = () => {
    if (!newHoliday) return;
    if (form.holidays.includes(newHoliday)) return toast("이미 등록된 날짜예요.", "error");
    set({ holidays: [...form.holidays, newHoliday].sort() });
    setNewHoliday("");
  };

  const toggleWeekday = (w: number) =>
    set({
      closedWeekdays: form.closedWeekdays.includes(w)
        ? form.closedWeekdays.filter((x) => x !== w)
        : [...form.closedWeekdays, w].sort(),
    });

  const save = async () => {
    setSaving(true);
    try {
      const s = await adminApi.updateSettings(form);
      setOriginal(s);
      setForm(s);
      toast("저장했어요. 휴무일에는 예약이 자동으로 막혀요.");
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "저장에 실패했어요.", "error");
    } finally {
      setSaving(false);
    }
  };

  const upcomingHolidays = form.holidays.filter((d) => d >= today());

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-mute">SETTINGS</p>
          <h1 className="mt-1 text-2xl font-semibold md:text-3xl">공지 · 휴무일</h1>
        </div>
        <div className="flex gap-2">
          {dirty && (
            <Button variant="ghost" size="sm" className="h-10" onClick={() => setForm(original)}>
              되돌리기
            </Button>
          )}
          <Button className="h-10" disabled={!dirty} loading={saving} onClick={save}>
            변경사항 저장
          </Button>
        </div>
      </header>

      {/* Notice */}
      <Card title="공지 배너" desc="손님용 홈 화면 맨 위에 표시돼요.">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold">배너 표시</span>
          <Toggle checked={form.noticeVisible} onChange={(v) => set({ noticeVisible: v })} />
        </div>
        <textarea
          value={form.notice}
          onChange={(e) => set({ notice: e.target.value })}
          maxLength={80}
          rows={2}
          className="w-full resize-none rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-ink"
          placeholder="예) 12월 24일은 오후 4시까지만 영업해요."
        />
        <p className="mt-1 text-right text-xs text-mute">{form.notice.length} / 80</p>
        <p className="mb-2 text-xs font-semibold text-mute">미리보기</p>
        <div
          className={`rounded-2xl px-4 py-2.5 text-center text-[13px] font-medium transition ${
            form.noticeVisible && form.notice ? "bg-accent text-paper" : "bg-mist text-mute"
          }`}
        >
          {form.noticeVisible ? form.notice || "공지 내용을 입력해 주세요" : "배너가 숨겨져 있어요"}
        </div>
      </Card>

      {/* Hours & weekly */}
      <Card title="영업시간 · 정기 휴무" desc="정기 휴무 요일은 예약 달력에서 선택할 수 없어요.">
        <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
          <TimeSelect value={form.openTime} onChange={(v) => set({ openTime: v })} />
          <span className="text-mute">부터</span>
          <TimeSelect value={form.closeTime} onChange={(v) => set({ closeTime: v })} />
          <span className="text-mute">까지</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 0].map((w) => {
            const on = form.closedWeekdays.includes(w);
            return (
              <button
                key={w}
                onClick={() => toggleWeekday(w)}
                className={`h-12 rounded-2xl border text-sm font-semibold transition ${
                  on ? "border-accent bg-accent text-paper" : "border-line hover:border-ink"
                }`}
              >
                {WEEKDAYS[w]}
                <span className="block text-[10px] font-medium opacity-80">{on ? "휴무" : "영업"}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Holidays */}
      <Card title="임시 휴무일" desc="등록한 날짜에는 손님이 예약할 수 없어요.">
        <div className="flex gap-2">
          <input
            type="date"
            min={today()}
            value={newHoliday}
            onChange={(e) => setNewHoliday(e.target.value)}
            className="h-11 flex-1 rounded-2xl border border-line px-3 text-sm outline-none focus:border-ink"
          />
          <Button variant="outline" className="h-11" disabled={!newHoliday} onClick={addHoliday}>
            추가
          </Button>
        </div>
        <ul className="mt-4 divide-y divide-line">
          {upcomingHolidays.length === 0 && <li className="py-4 text-sm text-mute">예정된 임시 휴무일이 없어요.</li>}
          {upcomingHolidays.map((d) => (
            <li key={d} className="flex items-center justify-between py-3">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <span className="size-1.5 rounded-full bg-accent" />
                {prettyDate(d)}
                {!original.holidays.includes(d) && <span className="text-xs font-medium text-accent">새로 추가</span>}
              </span>
              <button
                onClick={() => set({ holidays: form.holidays.filter((x) => x !== d) })}
                className="rounded-lg px-2 py-1 text-xs text-mute hover:bg-mist hover:text-accent"
              >
                삭제
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Card({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <section className="mb-4 rounded-2xl bg-paper p-6">
      <h2 className="font-bold">{title}</h2>
      <p className="mt-1 mb-5 text-xs text-mute">{desc}</p>
      {children}
    </section>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-ink" : "bg-line"}`}
    >
      <span className={`absolute top-0.5 size-5 rounded-full bg-paper shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

function TimeSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const options = Array.from({ length: 31 }, (_, i) => {
    const m = 7 * 60 + i * 30;
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  });
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-lg border border-line bg-paper px-3 font-semibold">
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
