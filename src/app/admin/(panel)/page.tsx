"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApi, api, ApiError } from "@/lib/api";
import type { Designer, Reservation, ReservationStatus, Service, Settings } from "@/lib/types";
import { WEEKDAYS, addDays, fromMin, parseDate, prettyDate, toDateStr, toMin, today, weekdayOf, won } from "@/lib/format";
import { Button, Skeleton, StatusBadge } from "@/components/ui";
import { useToast } from "@/components/Toast";

type Filter = "all" | ReservationStatus;

export default function AdminReservationsPage() {
  const toast = useToast();
  const [all, setAll] = useState<Reservation[] | null>(null);
  const [services, setServices] = useState<Record<string, Service>>({});
  const [designers, setDesigners] = useState<Designer[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [designerId, setDesignerId] = useState<string>("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const list = await adminApi.getReservations({});
    setAll(list);
    return list;
  }, []);

  useEffect(() => {
    Promise.all([load(), api.getServices(), api.getDesigners(), api.getSettings()]).then(([list, s, d, st]) => {
      setServices(Object.fromEntries(s.map((x) => [x.id, x])));
      setDesigners(d);
      setSettings(st);
      const first = list.find((r) => r.date >= today() && r.status !== "cancelled");
      setDate(first?.date ?? today());
    });
  }, [load]);

  const weekStart = useMemo(() => {
    if (!date) return today();
    const d = parseDate(date);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // 월요일 시작
    return toDateStr(d);
  }, [date]);
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const countByDate = useMemo(() => {
    const m: Record<string, number> = {};
    all?.forEach((r) => {
      if (r.status !== "cancelled") m[r.date] = (m[r.date] ?? 0) + 1;
    });
    return m;
  }, [all]);

  const dayList = useMemo(
    () => (all ?? []).filter((r) => r.date === date && (designerId === "all" || r.designerId === designerId)),
    [all, date, designerId]
  );
  const visible = dayList.filter((r) => filter === "all" || r.status === filter);
  const stats = {
    all: dayList.length,
    pending: dayList.filter((r) => r.status === "pending").length,
    confirmed: dayList.filter((r) => r.status === "confirmed").length,
    cancelled: dayList.filter((r) => r.status === "cancelled").length,
  };
  const revenue = dayList
    .filter((r) => r.status === "confirmed")
    .reduce((sum, r) => sum + (services[r.serviceId]?.price ?? 0), 0);

  const isClosed =
    !!date && !!settings && (settings.closedWeekdays.includes(weekdayOf(date)) || settings.holidays.includes(date));

  const changeStatus = async (r: Reservation, status: ReservationStatus) => {
    setBusy(r.id + status);
    try {
      const updated = await adminApi.updateReservationStatus(r.id, status);
      setAll((list) => list?.map((x) => (x.id === r.id ? updated : x)) ?? null);
      toast(
        status === "confirmed" ? `${r.customerName}님 예약을 확정했어요.` : status === "cancelled" ? "예약을 취소했어요." : "확정 대기로 되돌렸어요."
      );
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "변경에 실패했어요.", "error");
    } finally {
      setBusy(null);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
    toast("최신 예약을 불러왔어요.");
  };

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-mute">RESERVATIONS</p>
          <h1 className="mt-1 text-2xl font-black md:text-3xl">예약 관리</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-9 bg-white" loading={refreshing} onClick={refresh}>
            새로고침
          </Button>
          <input
            type="date"
            value={date ?? ""}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="h-9 rounded-xl border border-line bg-white px-3 text-sm"
          />
        </div>
      </header>

      {/* Week strip */}
      <div className="mb-6 rounded-2xl bg-white p-2">
        <div className="flex items-center gap-1">
          <button onClick={() => setDate(addDays(weekStart, -7))} className="h-16 w-9 shrink-0 rounded-xl text-mute hover:bg-mist">
            ‹
          </button>
          <div className="grid flex-1 grid-cols-7 gap-1">
            {week.map((d) => {
              const active = d === date;
              const closed = settings && (settings.closedWeekdays.includes(weekdayOf(d)) || settings.holidays.includes(d));
              return (
                <button
                  key={d}
                  onClick={() => setDate(d)}
                  className={`flex h-16 flex-col items-center justify-center rounded-xl transition ${
                    active ? "bg-ink text-white" : "hover:bg-mist"
                  }`}
                >
                  <span className={`text-[11px] ${active ? "text-neutral-400" : "text-mute"}`}>
                    {WEEKDAYS[weekdayOf(d)]}
                    {d === today() && " · 오늘"}
                  </span>
                  <span className="text-lg font-bold">{parseDate(d).getDate()}</span>
                  <span className={`text-[10px] font-semibold ${active ? "text-accent" : closed ? "text-neutral-300" : "text-accent"}`}>
                    {closed ? "휴무" : countByDate[d] ? `${countByDate[d]}건` : " "}
                  </span>
                </button>
              );
            })}
          </div>
          <button onClick={() => setDate(addDays(weekStart, 7))} className="h-16 w-9 shrink-0 rounded-xl text-mute hover:bg-mist">
            ›
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="전체 예약" value={`${stats.all}건`} />
        <Stat label="확정 대기" value={`${stats.pending}건`} accent={stats.pending > 0} />
        <Stat label="예약 확정" value={`${stats.confirmed}건`} />
        <Stat label="확정 예상 매출" value={won(revenue)} />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="font-bold">{date ? prettyDate(date) : "—"}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={designerId}
              onChange={(e) => setDesignerId(e.target.value)}
              className="h-8 rounded-lg border border-line bg-white px-2 text-xs font-semibold"
            >
              <option value="all">전체 디자이너</option>
              {designers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} {d.role}
                </option>
              ))}
            </select>
            <div className="flex rounded-lg bg-mist p-0.5">
              {(
                [
                  ["all", "전체", stats.all],
                  ["pending", "대기", stats.pending],
                  ["confirmed", "확정", stats.confirmed],
                  ["cancelled", "취소", stats.cancelled],
                ] as const
              ).map(([k, l, n]) => (
                <button
                  key={k}
                  onClick={() => setFilter(k)}
                  className={`h-7 rounded-md px-3 text-xs font-semibold transition ${
                    filter === k ? "bg-white shadow-sm" : "text-mute hover:text-ink"
                  }`}
                >
                  {l} {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!all || !date ? (
          <div className="space-y-2 p-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="px-5 py-20 text-center text-sm text-mute">
            {isClosed ? "휴무일이에요. 예약을 받지 않아요." : "해당하는 예약이 없어요."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-mute">
                  <th className="px-5 py-3 font-semibold">시간</th>
                  <th className="px-3 py-3 font-semibold">고객</th>
                  <th className="px-3 py-3 font-semibold">시술</th>
                  <th className="px-3 py-3 font-semibold">디자이너</th>
                  <th className="px-3 py-3 font-semibold">요청사항</th>
                  <th className="px-3 py-3 font-semibold">상태</th>
                  <th className="px-5 py-3 text-right font-semibold">관리</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => {
                  const s = services[r.serviceId];
                  const d = designers.find((x) => x.id === r.designerId);
                  return (
                    <tr key={r.id} className={`border-b border-line last:border-0 ${r.status === "cancelled" ? "text-neutral-400" : ""}`}>
                      <td className="px-5 py-4 align-top">
                        <p className="font-bold">{r.time}</p>
                        <p className="text-xs text-mute">~ {fromMin(toMin(r.time) + r.durationMin)}</p>
                      </td>
                      <td className="px-3 py-4 align-top">
                        <p className="font-semibold">{r.customerName}</p>
                        <p className="text-xs text-mute">{r.phone}</p>
                      </td>
                      <td className="px-3 py-4 align-top">
                        <p className="font-semibold">{s?.name ?? "삭제된 시술"}</p>
                        <p className="text-xs text-mute">{s ? won(s.price) : ""}</p>
                      </td>
                      <td className="px-3 py-4 align-top">{d?.name}</td>
                      <td className="max-w-[180px] px-3 py-4 align-top text-xs text-neutral-600">{r.memo || <span className="text-neutral-300">—</span>}</td>
                      <td className="px-3 py-4 align-top">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-5 py-4 align-top">
                        <div className="flex justify-end gap-1.5">
                          {r.status === "pending" && (
                            <>
                              <Button size="sm" loading={busy === r.id + "confirmed"} onClick={() => changeStatus(r, "confirmed")}>
                                확정
                              </Button>
                              <Button size="sm" variant="ghost" className="text-mute" loading={busy === r.id + "cancelled"} onClick={() => changeStatus(r, "cancelled")}>
                                취소
                              </Button>
                            </>
                          )}
                          {r.status === "confirmed" && (
                            <Button size="sm" variant="ghost" className="text-mute" loading={busy === r.id + "cancelled"} onClick={() => changeStatus(r, "cancelled")}>
                              예약 취소
                            </Button>
                          )}
                          {r.status === "cancelled" && (
                            <Button size="sm" variant="outline" loading={busy === r.id + "pending"} onClick={() => changeStatus(r, "pending")}>
                              되돌리기
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl bg-white p-5">
      <p className="text-xs font-semibold text-mute">{label}</p>
      <p className={`mt-2 text-2xl font-black ${accent ? "text-accent" : ""}`}>{value}</p>
    </div>
  );
}
