"use client";

import type { ReservationStatus } from "@/lib/types";

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
      aria-label="불러오는 중"
    />
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "accent";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  loading,
  disabled,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const v = {
    primary: "bg-ink text-white hover:bg-neutral-800 disabled:bg-neutral-300",
    accent: "bg-accent text-white hover:brightness-95 disabled:bg-neutral-300",
    outline: "border border-ink text-ink hover:bg-ink hover:text-white disabled:border-neutral-300 disabled:text-neutral-300",
    ghost: "text-ink hover:bg-mist disabled:text-neutral-300",
  }[variant];
  const s = { sm: "h-8 px-3 text-xs", md: "h-11 px-5 text-sm", lg: "h-14 px-6 text-base" }[size];
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed ${v} ${s} ${className}`}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export const STATUS_LABEL: Record<ReservationStatus, string> = {
  pending: "확정 대기",
  confirmed: "예약 확정",
  cancelled: "취소됨",
};

export function StatusBadge({ status }: { status: ReservationStatus }) {
  const cls = {
    pending: "bg-accent-soft text-accent",
    confirmed: "bg-ink text-white",
    cancelled: "bg-mist text-mute line-through",
  }[status];
  return (
    <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap ${cls}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-mist ${className}`} />;
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span className="mt-1.5 block text-xs text-accent">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-mute">{hint}</span>
      ) : null}
    </label>
  );
}

export const inputCls =
  "h-12 w-full rounded-xl border border-line bg-white px-4 text-[15px] outline-none transition placeholder:text-neutral-400 focus:border-ink";
