import Link from "next/link";
import SiteHeader, { Logo } from "@/components/SiteHeader";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader />
      <main className="flex-1 pt-16">{children}</main>
      <footer className="bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-10 md:px-8">
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div>
              <Logo light />
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-paper/60">
                서울시 성동구 성수이로 00, 2층
                <br />
                02-000-0000 · 10:00 – 20:00 · 월요일 휴무
              </p>
            </div>
            <div className="flex gap-6 text-sm text-paper/70">
              <Link href="/booking" className="hover:text-paper">예약하기</Link>
              <Link href="/booking/check" className="hover:text-paper">예약 확인</Link>
              <Link href="/admin" className="hover:text-paper">관리자</Link>
            </div>
          </div>
          <div className="mt-14 flex flex-col gap-2 border-t border-paper/10 pt-6 text-[11px] text-paper/40 md:flex-row md:justify-between">
            <p>※ 포트폴리오용 가상 매장입니다. 실제 예약이 이루어지지 않아요.</p>
            <p>
              Photos from{" "}
              <a href="https://unsplash.com/license" target="_blank" rel="noreferrer" className="underline underline-offset-2">
                Unsplash
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
