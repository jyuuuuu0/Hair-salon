"use client";

import { useEffect, useState } from "react";
import { adminApi, api, ApiError } from "@/lib/api";
import type { Service, ServiceCategory } from "@/lib/types";
import { Button, Skeleton } from "@/components/ui";
import { useToast } from "@/components/Toast";

const CATEGORIES: ServiceCategory[] = ["커트", "펌", "컬러", "케어"];
const DURATIONS = [30, 60, 90, 120, 150, 180, 210, 240];

export default function AdminPricesPage() {
  const toast = useToast();
  const [original, setOriginal] = useState<Service[] | null>(null);
  const [rows, setRows] = useState<Service[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getServices().then((s) => {
      setOriginal(s);
      setRows(s);
    });
  }, []);

  const dirty = JSON.stringify(original) !== JSON.stringify(rows);
  const changedIds = new Set(
    rows.filter((r) => JSON.stringify(r) !== JSON.stringify(original?.find((o) => o.id === r.id))).map((r) => r.id)
  );

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const update = (id: string, patch: Partial<Service>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const add = (category: ServiceCategory) =>
    setRows((rs) => [
      ...rs,
      { id: `s${Date.now()}`, category, name: "", price: 0, durationMin: 60, description: "" },
    ]);

  const remove = (id: string) => setRows((rs) => rs.filter((r) => r.id !== id));

  const save = async () => {
    setSaving(true);
    try {
      const saved = await adminApi.updateServices(rows);
      setOriginal(saved);
      setRows(saved);
      toast("가격표를 저장했어요. 손님 화면에 바로 반영돼요.");
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "저장에 실패했어요.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl pb-24">
      <header className="mb-6">
        <p className="text-xs font-semibold tracking-[0.2em] text-mute">PRICE</p>
        <h1 className="mt-1 text-2xl font-black md:text-3xl">가격표 수정</h1>
        <p className="mt-2 text-sm text-mute">시술 이름, 가격, 소요 시간을 바꾸고 저장하면 예약 화면에 바로 반영돼요.</p>
      </header>

      {!original ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {CATEGORIES.map((cat) => {
            const list = rows.filter((r) => r.category === cat);
            return (
              <section key={cat} className="overflow-hidden rounded-2xl bg-white">
                <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                  <h2 className="font-bold">
                    {cat} <span className="text-sm font-medium text-mute">{list.length}</span>
                  </h2>
                  <Button size="sm" variant="ghost" onClick={() => add(cat)}>
                    + 시술 추가
                  </Button>
                </div>
                <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(0,1.4fr)_130px_110px_36px] gap-3 px-5 pt-3 text-xs font-semibold text-mute md:grid">
                  <span>시술 이름</span>
                  <span>설명</span>
                  <span>가격</span>
                  <span>소요 시간</span>
                  <span />
                </div>
                <div className="divide-y divide-line">
                  {list.map((r) => (
                    <div
                      key={r.id}
                      className={`grid grid-cols-2 gap-2 px-5 py-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.4fr)_130px_110px_36px] md:items-center md:gap-3 ${
                        changedIds.has(r.id) ? "bg-accent-soft/50" : ""
                      }`}
                    >
                      <input
                        value={r.name}
                        onChange={(e) => update(r.id, { name: e.target.value })}
                        placeholder="시술 이름"
                        className={`col-span-2 h-10 rounded-lg border bg-white px-3 text-sm font-semibold outline-none focus:border-ink md:col-span-1 ${
                          r.name.trim() ? "border-line" : "border-accent"
                        }`}
                      />
                      <input
                        value={r.description}
                        onChange={(e) => update(r.id, { description: e.target.value })}
                        placeholder="설명 (선택)"
                        className="col-span-2 h-10 rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-ink md:col-span-1"
                      />
                      <div className="relative">
                        <input
                          value={r.price ? r.price.toLocaleString("ko-KR") : ""}
                          onChange={(e) => update(r.id, { price: Number(e.target.value.replace(/\D/g, "").slice(0, 8)) })}
                          inputMode="numeric"
                          placeholder="0"
                          className="h-10 w-full rounded-lg border border-line bg-white pr-8 pl-3 text-right text-sm font-semibold outline-none focus:border-ink"
                        />
                        <span className="absolute top-1/2 right-3 -translate-y-1/2 text-xs text-mute">원</span>
                      </div>
                      <select
                        value={r.durationMin}
                        onChange={(e) => update(r.id, { durationMin: Number(e.target.value) })}
                        className="h-10 rounded-lg border border-line bg-white px-2 text-sm outline-none focus:border-ink"
                      >
                        {DURATIONS.map((m) => (
                          <option key={m} value={m}>
                            {m < 60 ? `${m}분` : `${m / 60}시간`}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => remove(r.id)}
                        className="col-span-2 h-9 rounded-lg text-xs text-mute hover:bg-mist hover:text-accent md:col-span-1 md:size-9"
                        aria-label="삭제"
                      >
                        <span className="md:hidden">삭제</span>
                        <span className="hidden md:inline">✕</span>
                      </button>
                    </div>
                  ))}
                  {list.length === 0 && <p className="px-5 py-6 text-sm text-mute">등록된 시술이 없어요.</p>}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Save bar */}
      <div
        className={`fixed right-0 bottom-0 left-0 z-30 transition-transform md:left-60 ${
          dirty ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 rounded-t-2xl bg-ink px-5 py-3.5 text-white shadow-2xl md:mb-6 md:rounded-2xl">
          <p className="text-sm">
            <b className="text-accent">{changedIds.size + Math.max(0, (original?.length ?? 0) - rows.length)}</b>개 항목이 변경됐어요
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" className="h-9 text-neutral-300 hover:bg-neutral-800 hover:text-white" onClick={() => original && setRows(original)}>
              되돌리기
            </Button>
            <Button size="sm" variant="accent" className="h-9 px-4" loading={saving} onClick={save}>
              저장하기
            </Button>
          </div>
        </div>
      </div>

    </div>
  );
}
