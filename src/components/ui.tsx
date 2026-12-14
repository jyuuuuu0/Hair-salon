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
    primary: "bg-ink text-paper hover:bg-accent disabled:bg-sand disabled:text-paper",
    accent: "bg-accent text-paper hover:bg-ink disabled:bg-sand",
    outline: "border border-ink text-ink hover:bg-ink hover:text-paper disabled:border-line disabled:text-sand",
    ghost: "text-ink hover:bg-mist disabled:text-sand",
  }[variant];
  const s = { sm: "h-8 px-3 text-xs", md: "h-11 px-5 text-sm", lg: "h-14 px-6 text-base" }[size];
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-300 disabled:cursor-not-allowed ${v} ${s} ${className}`}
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
    confirmed: "bg-ink text-paper",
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
  "h-12 w-full rounded-2xl border border-line bg-white/70 px-4 text-[15px] outline-none transition placeholder:text-sand focus:border-ink";
