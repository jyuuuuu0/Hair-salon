export type ServiceCategory = "커트" | "펌" | "컬러" | "케어";

export interface Service {
  id: string;
  category: ServiceCategory;
  name: string;
  price: number;
  durationMin: number;
  description: string;
}

export interface Designer {
  id: string;
  name: string;
  role: string;
  intro: string;
  specialties: string[];
  /** 0(일) ~ 6(토) — 디자이너 개인 휴무 요일 */
  offWeekdays: number[];
}

export type ReservationStatus = "pending" | "confirmed" | "cancelled";

export interface Reservation {
  id: string;
  serviceId: string;
  designerId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMin: number;
  customerName: string;
  phone: string;
  memo: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface Settings {
  notice: string;
  noticeVisible: boolean;
  /** 지정 휴무일 YYYY-MM-DD */
  holidays: string[];
  /** 정기 휴무 요일 0(일) ~ 6(토) */
  closedWeekdays: number[];
  openTime: string;
  closeTime: string;
}

export interface CreateReservationInput {
  serviceId: string;
  designerId: string;
  date: string;
  time: string;
  customerName: string;
  phone: string;
  memo: string;
}
