"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminApi, ApiError, DEMO_ADMIN } from "@/lib/api";
import { Button, Field, inputCls } from "@/components/ui";
import { Photo } from "@/components/motion";
import { Logo } from "@/components/SiteHeader";
import { PHOTOS } from "@/lib/photos";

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
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-paper md:flex">
        <Photo id={PHOTOS.interiorArch} alt="" sizes="50vw" className="opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/20" />
        <Link href="/" className="relative">
          <Logo light />
        </Link>
        <div className="relative">
          <p className="text-4xl leading-tight font-semibold">
            예약, 가격, 휴무일.
            <br />
            <span className="font-serif font-normal italic text-sand">사장님이 직접</span> 관리하세요.
          </p>
          <p className="mt-4 text-sm text-mute">개발자에게 연락하지 않아도 바로 바뀌어요.</p>
        </div>
        <p className="text-xs text-ink/60">© GYEOL HAIR Admin</p>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <form onSubmit={submit} className="w-full max-w-sm">
          <p className="mb-1 text-xs font-semibold tracking-[0.25em] text-mute">ADMIN</p>
          <h1 className="mb-8 text-3xl font-semibold">관리자 로그인</h1>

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

          <div className="mt-6 rounded-2xl border border-dashed border-line p-4 text-xs leading-relaxed text-mute">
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
