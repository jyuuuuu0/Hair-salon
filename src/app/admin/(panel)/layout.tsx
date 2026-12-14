"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/Toast";

const NAV = [
  { href: "/admin", label: "예약 관리" },
  { href: "/admin/prices", label: "가격표 수정" },
  { href: "/admin/settings", label: "공지 · 휴무일" },
];

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const [session, setSession] = useState<{ email: string } | null | undefined>(undefined);

  useEffect(() => {
    const s = adminApi.getSession();
    if (!s) router.replace("/admin/login");
    else setSession(s);
  }, [router]);

  if (!session) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-mute">
        <Spinner />
      </div>
    );
  }

  const logout = async () => {
    await adminApi.logout();
    router.replace("/admin/login");
  };

  const reset = async () => {
    await adminApi.resetDemo();
    toast("데모 데이터를 초기화했어요.");
    setTimeout(() => location.reload(), 400);
  };

  return (
    <div className="min-h-dvh bg-mist md:flex">
      <aside className="flex shrink-0 flex-col bg-ink text-white md:sticky md:top-0 md:h-dvh md:w-60">
        <div className="flex items-center justify-between px-6 py-5 md:block">
          <Link href="/" className="flex items-baseline gap-2" target="_blank">
            <span className="text-lg font-black">결</span>
            <span className="text-[10px] font-semibold tracking-[0.25em] text-neutral-500">ADMIN</span>
          </Link>
          <button onClick={logout} className="text-xs text-neutral-400 md:hidden">
            로그아웃
          </button>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 md:mt-4 md:flex-col md:pb-0">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active ? "bg-white text-ink" : "text-neutral-400 hover:bg-neutral-900 hover:text-white"
                }`}
              >
                <span className={`size-1.5 rounded-full ${active ? "bg-accent" : "bg-neutral-700"}`} />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden border-t border-neutral-800 p-4 text-xs md:block">
          <p className="truncate text-neutral-400">{session.email}</p>
          <div className="mt-3 flex gap-3">
            <button onClick={logout} className="text-neutral-300 hover:text-white">
              로그아웃
            </button>
            <button onClick={reset} className="text-neutral-500 hover:text-white">
              데모 초기화
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-5 md:p-10">{children}</main>
    </div>
  );
}
