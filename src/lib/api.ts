/**
 * Mock API
 * --------------------------------------------------------------
 * 실제 서버 대신 브라우저 localStorage를 DB처럼 사용합니다.
 * 모든 함수는 네트워크 요청처럼 지연(latency) 후 Promise를 반환하고,
 * 콘솔에 요청 로그를 남깁니다. 실제 백엔드(Supabase 등)를 붙일 때는
 * 이 파일의 함수 내부만 fetch / supabase 호출로 바꾸면 됩니다.
 */
import type {
  CreateReservationInput,
  Designer,
  Reservation,
  ReservationStatus,
  Service,
  Settings,
} from "./types";
import { seedDesigners, seedReservations, seedServices, seedSettings } from "./seed";
import { fromMin, toMin, today, weekdayOf } from "./format";

const DB_KEY = "gyeol-hair:db:v1";
const SESSION_KEY = "gyeol-hair:admin-session";

export const DEMO_ADMIN = { email: "admin@gyeolhair.kr", password: "gyeol1234" };

interface DB {
  services: Service[];
  designers: Designer[];
  reservations: Reservation[];
  settings: Settings;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/* ---------------- internal ---------------- */

const createSeed = (): DB => {
  const settings = seedSettings();
  return {
    services: seedServices,
    designers: seedDesigners,
    reservations: seedReservations(settings),
    settings,
  };
};

const load = (): DB => {
  if (typeof window === "undefined") return createSeed();
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch {}
  const db = createSeed();
  save(db);
  return db;
};

const save = (db: DB) => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {}
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 요청 흉내: 지연 + 콘솔 로그 + 깊은 복사 */
async function request<T>(method: string, path: string, handler: (db: DB) => T): Promise<T> {
  const started = performance.now();
  await sleep(350 + Math.random() * 450);
  const db = load();
  try {
    const result = handler(db);
    if (method !== "GET") save(db);
    console.info(
      `%c${method}%c ${path} %c200 · ${Math.round(performance.now() - started)}ms`,
      "color:#c0532f;font-weight:700",
      "color:inherit",
      "color:#16a34a"
    );
    return structuredClone(result);
  } catch (e) {
    const err = e instanceof ApiError ? e : new ApiError(500, "서버 오류가 발생했어요.");
    console.warn(`${method} ${path} ${err.status} · ${err.message}`);
    throw err;
  }
}

const requireAdmin = () => {
  if (typeof window === "undefined" || !localStorage.getItem(SESSION_KEY)) {
    throw new ApiError(401, "로그인이 필요해요.");
  }
};

const SLOT_STEP = 30;

const isClosedDay = (s: Settings, date: string) =>
  s.closedWeekdays.includes(weekdayOf(date)) || s.holidays.includes(date);

const overlaps = (aStart: number, aDur: number, bStart: number, bDur: number) =>
  aStart < bStart + bDur && bStart < aStart + aDur;

/* ---------------- public (손님) ---------------- */

export interface TimeSlot {
  time: string;
  available: boolean;
  reason?: "booked" | "past" | "closing";
}

export const api = {
  getServices: () => request("GET", "/api/services", (db) => db.services),

  getDesigners: () => request("GET", "/api/designers", (db) => db.designers),

  getSettings: () => request("GET", "/api/settings", (db) => db.settings),

  /** 날짜가 예약 가능한지 (정기휴무·지정휴무·디자이너 휴무) */
  getClosedDates: (designerId: string, dates: string[]) =>
    request("GET", `/api/designers/${designerId}/closed-dates`, (db) => {
      const designer = db.designers.find((d) => d.id === designerId);
      return dates.filter(
        (d) => isClosedDay(db.settings, d) || !!designer?.offWeekdays.includes(weekdayOf(d))
      );
    }),

  /** 특정 디자이너·날짜·시술 길이 기준 예약 가능 시간 */
  getTimeSlots: (designerId: string, date: string, durationMin: number) =>
    request("GET", `/api/slots?designer=${designerId}&date=${date}`, (db): TimeSlot[] => {
      const { openTime, closeTime } = db.settings;
      const taken = db.reservations.filter(
        (r) => r.designerId === designerId && r.date === date && r.status !== "cancelled"
      );
      const now = new Date();
      const nowMin = date === today() ? now.getHours() * 60 + now.getMinutes() : -1;
      const slots: TimeSlot[] = [];
      for (let t = toMin(openTime); t < toMin(closeTime); t += SLOT_STEP) {
        let reason: TimeSlot["reason"];
        if (t <= nowMin) reason = "past";
        else if (taken.some((r) => overlaps(t, durationMin, toMin(r.time), r.durationMin))) reason = "booked";
        else if (t + durationMin > toMin(closeTime)) reason = "closing";
        slots.push({ time: fromMin(t), available: !reason, reason });
      }
      return slots;
    }),

  createReservation: (input: CreateReservationInput) =>
    request("POST", "/api/reservations", (db) => {
      const service = db.services.find((s) => s.id === input.serviceId);
      const designer = db.designers.find((d) => d.id === input.designerId);
      if (!service || !designer) throw new ApiError(400, "잘못된 요청이에요.");
      if (isClosedDay(db.settings, input.date) || designer.offWeekdays.includes(weekdayOf(input.date)))
        throw new ApiError(409, "선택한 날짜는 휴무일이에요.");
      const clash = db.reservations.some(
        (r) =>
          r.designerId === input.designerId &&
          r.date === input.date &&
          r.status !== "cancelled" &&
          overlaps(toMin(input.time), service.durationMin, toMin(r.time), r.durationMin)
      );
      if (clash) throw new ApiError(409, "방금 다른 손님이 이 시간을 예약했어요. 다른 시간을 골라 주세요.");

      const nextNo = Math.max(1000, ...db.reservations.map((r) => Number(r.id.slice(1)))) + 1;
      const reservation: Reservation = {
        ...input,
        id: `R${nextNo}`,
        durationMin: service.durationMin,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      db.reservations.push(reservation);
      return reservation;
    }),

  findReservationsByPhone: (phone: string) =>
    request("GET", `/api/reservations?phone=${phone}`, (db) =>
      db.reservations
        .filter((r) => r.phone === phone)
        .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
    ),

  cancelMyReservation: (id: string, phone: string) =>
    request("PATCH", `/api/reservations/${id}/cancel`, (db) => {
      const r = db.reservations.find((x) => x.id === id && x.phone === phone);
      if (!r) throw new ApiError(404, "예약을 찾을 수 없어요.");
      r.status = "cancelled";
      return r;
    }),
};

/* ---------------- admin (관리자) ---------------- */

export const adminApi = {
  login: (email: string, password: string) =>
    request("POST", "/api/auth/login", () => {
      if (email.trim() !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password)
        throw new ApiError(401, "이메일 또는 비밀번호가 올바르지 않아요.");
      const session = { email, token: crypto.randomUUID(), at: Date.now() };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    }),

  logout: () =>
    request("POST", "/api/auth/logout", () => {
      localStorage.removeItem(SESSION_KEY);
      return true;
    }),

  getSession: (): { email: string } | null => {
    if (typeof window === "undefined") return null;
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
    } catch {
      return null;
    }
  },

  getReservations: (params: { date?: string }) =>
    request("GET", `/api/admin/reservations${params.date ? `?date=${params.date}` : ""}`, (db) => {
      requireAdmin();
      return db.reservations
        .filter((r) => !params.date || r.date === params.date)
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    }),

  updateReservationStatus: (id: string, status: ReservationStatus) =>
    request("PATCH", `/api/admin/reservations/${id}`, (db) => {
      requireAdmin();
      const r = db.reservations.find((x) => x.id === id);
      if (!r) throw new ApiError(404, "예약을 찾을 수 없어요.");
      if (status !== "cancelled" && r.status === "cancelled") {
        const clash = db.reservations.some(
          (o) =>
            o.id !== r.id &&
            o.designerId === r.designerId &&
            o.date === r.date &&
            o.status !== "cancelled" &&
            overlaps(toMin(r.time), r.durationMin, toMin(o.time), o.durationMin)
        );
        if (clash) throw new ApiError(409, "같은 시간에 다른 예약이 있어 되돌릴 수 없어요.");
      }
      r.status = status;
      return r;
    }),

  updateServices: (services: Service[]) =>
    request("PUT", "/api/admin/services", (db) => {
      requireAdmin();
      if (services.some((s) => !s.name.trim() || s.price < 0 || s.durationMin < 30))
        throw new ApiError(400, "시술 이름, 가격, 소요 시간을 확인해 주세요.");
      db.services = services;
      return db.services;
    }),

  updateSettings: (settings: Settings) =>
    request("PUT", "/api/admin/settings", (db) => {
      requireAdmin();
      db.settings = { ...settings, holidays: [...new Set(settings.holidays)].sort() };
      return db.settings;
    }),

  resetDemo: () =>
    request("POST", "/api/admin/reset", (db) => {
      Object.assign(db, createSeed());
      return true;
    }),
};
