"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { Designer, Reservation, Service } from "@/lib/types";
import { formatPhone, isValidPhone, prettyDate, today, won } from "@/lib/format";
import { Button, StatusBadge, inputCls } from "@/components/ui";
import { useToast } from "@/components/Toast";

export default function CheckPage() {
  return (
    <Suspense>
      <CheckInner />
    </Suspense>
  );
}

function CheckInner() {
  const params = useSearchParams();
  const toast = useToast();
  const [phone, setPhone] = useState(params.get("phone") ?? "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Reservation[] | null>(null);
  const [services, setServices] = useState<Record<string, Service>>({});
  const [designers, setDesigners] = useState<Record<string, Designer>>({});
  const [cancelling, setCancelling] = useState<string | null>(null);

  const search = async (p = phone) => {
    if (!isValidPhone(p)) return;
    setLoading(true);
    try {
      const [list, s, d] = await Promise.all([api.findReservationsByPhone(p), api.getServices(), api.getDesigners()]);
      setServices(Object.fromEntries(s.map((x) => [x.id, x])));
      setDesigners(Object.fromEntries(d.map((x) => [x.id, x])));
      setResult(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.get("phone")) search(params.get("phone")!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancel = async (r: Reservation) => {
    setCancelling(r.id);
    try {
      const updated = await api.cancelMyReservation(r.id, r.phone);
      setResult((list) => list?.map((x) => (x.id === r.id ? updated : x)) ?? null);
      toast("예약이 취소되었어요.");
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "취소에 실패했어요.", "error");
    } finally {
      setCancelling(null);
    }
  };

  const upcoming = result?.filter((r) => r.date >= today()) ?? [];
  const past = result?.filter((r) => r.date < today()) ?? [];

  return (
    <div className="mx-auto max-w-xl px-5 pt-10 pb-20">
      <h1 className="text-[26px] font-semibold">예약 확인</h1>
      <p className="mt-1.5 text-sm text-mute">예약할 때 입력한 연락처로 조회할 수 있어요.</p>

      <form
        className="mt-8 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
      >
        <input
          className={inputCls}
          value={phone}
          onChange={(e) => setPhone(formatPhone(e.target.value))}
          placeholder="010-0000-0000"
          inputMode="numeric"
        />
        <Button type="submit" className="h-12 shrink-0 px-6" disabled={!isValidPhone(phone)} loading={loading}>
          조회
        </Button>
      </form>
      <p className="mt-2 text-xs text-mute">
        체험용 번호: <button className="underline" onClick={() => { setPhone("010-2345-6789"); search("010-2345-6789"); }}>010-2345-6789</button>
      </p>

      {result && (
        <div className="animate-fade-up mt-10">
          {result.length === 0 ? (
            <div className="rounded-2xl bg-mist px-5 py-12 text-center">
              <p className="font-semibold">조회된 예약이 없어요</p>
              <p className="mt-1 text-sm text-mute">번호를 다시 확인하거나 새로 예약해 주세요.</p>
              <Link href="/booking" className="mt-5 inline-flex h-10 items-center rounded-2xl bg-ink px-5 text-sm font-semibold text-paper">
                예약하러 가기
              </Link>
            </div>
          ) : (
            <>
              <Section title="다가오는 예약" count={upcoming.length}>
                {upcoming.map((r) => (
                  <Card key={r.id} r={r} s={services[r.serviceId]} d={designers[r.designerId]}>
                    {r.status !== "cancelled" && (
                      <Button variant="ghost" size="sm" className="-mr-2 text-mute" loading={cancelling === r.id} onClick={() => cancel(r)}>
                        예약 취소
                      </Button>
                    )}
                  </Card>
                ))}
                {upcoming.length === 0 && <p className="text-sm text-mute">예정된 예약이 없어요.</p>}
              </Section>
              {past.length > 0 && (
                <Section title="지난 방문" count={past.length}>
                  {past.map((r) => (
                    <Card key={r.id} r={r} s={services[r.serviceId]} d={designers[r.designerId]} dim />
                  ))}
                </Section>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-sm font-bold">
        {title} <span className="text-mute">{count}</span>
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Card({
  r,
  s,
  d,
  dim,
  children,
}: {
  r: Reservation;
  s?: Service;
  d?: Designer;
  dim?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={`rounded-2xl border border-line p-5 ${dim ? "opacity-60" : ""}`}>
      <div className="mb-3 flex items-center justify-between">
        <StatusBadge status={r.status} />
        <span className="font-mono text-xs text-mute">{r.id}</span>
      </div>
      <p className="text-lg font-semibold">
        {prettyDate(r.date)} {r.time}
      </p>
      <p className="mt-1 text-sm text-ink/60">
        {s?.name ?? "삭제된 시술"} · {d ? `${d.name} ${d.role}` : "-"}
      </p>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
        <span className="text-sm font-bold">{s ? won(s.price) : ""}</span>
        {children}
      </div>
    </div>
  );
}
