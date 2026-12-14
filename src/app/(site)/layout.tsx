import Link from "next/link";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-lg font-black tracking-tight">결</span>
            <span className="text-[11px] font-semibold tracking-[0.25em] text-mute">GYEOL HAIR</span>
          </Link>
          <nav className="flex items-center gap-1 text-sm font-medium">
            <Link href="/booking/check" className="rounded-lg px-3 py-2 hover:bg-mist">
              예약 확인
            </Link>
            <Link href="/booking" className="rounded-lg bg-ink px-3.5 py-2 text-white hover:bg-neutral-800">
              예약하기
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line bg-mist">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-10 text-xs leading-relaxed text-mute md:flex-row md:justify-between">
          <div>
            <p className="mb-1 font-bold text-ink">결 헤어 GYEOL HAIR</p>
            <p>서울시 성동구 성수이로 00, 2층 · 02-000-0000</p>
            <p>※ 포트폴리오용 가상 매장입니다. 실제 예약이 이루어지지 않아요.</p>
          </div>
          <Link href="/admin" className="self-start underline underline-offset-4 hover:text-ink">
            관리자
          </Link>
        </div>
      </footer>
    </div>
  );
}
