"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminApi, ApiError, DEMO_ADMIN } from "@/lib/api";
import { Button, Field, inputCls } from "@/components/ui";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (adminApi.getSession()) router.replace("/admin");
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await adminApi.login(email, password);
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "로그인에 실패했어요.");
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-dvh md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink p-12 text-white md:flex">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-xl font-black">결</span>
          <span className="text-[11px] font-semibold tracking-[0.25em] text-neutral-500">GYEOL HAIR</span>
        </Link>
        <div>
          <p className="text-4xl leading-tight font-black">
            예약, 가격, 휴무일.
            <br />
            <span className="text-accent">사장님이 직접</span> 관리하세요.
          </p>
          <p className="mt-4 text-sm text-neutral-400">개발자에게 연락하지 않아도 바로 바뀌어요.</p>
        </div>
        <p className="text-xs text-neutral-600">© GYEOL HAIR Admin</p>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <form onSubmit={submit} className="w-full max-w-sm">
          <p className="mb-1 text-xs font-semibold tracking-[0.25em] text-mute">ADMIN</p>
          <h1 className="mb-8 text-3xl font-black">관리자 로그인</h1>

          <div className="space-y-4">
            <Field label="이메일">
              <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
            </Field>
            <Field label="비밀번호">
              <input
                className={inputCls}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </Field>
          </div>

          {error && <p className="mt-4 rounded-lg bg-accent-soft px-3 py-2.5 text-sm text-accent">{error}</p>}

          <Button type="submit" size="lg" className="mt-6 w-full" loading={loading} disabled={!email || !password}>
            로그인
          </Button>

          <div className="mt-6 rounded-xl border border-dashed border-line p-4 text-xs leading-relaxed text-mute">
            <p className="mb-1 font-semibold text-ink">데모 계정</p>
            <p>
              {DEMO_ADMIN.email} / {DEMO_ADMIN.password}
            </p>
            <button
              type="button"
              className="mt-2 font-semibold text-ink underline underline-offset-4"
              onClick={() => {
                setEmail(DEMO_ADMIN.email);
                setPassword(DEMO_ADMIN.password);
              }}
            >
              자동 입력
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
