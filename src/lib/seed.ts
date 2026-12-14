import type { Designer, Reservation, Service, Settings } from "./types";
import { addDays, today, weekdayOf } from "./format";

export const seedServices: Service[] = [
  { id: "s1", category: "커트", name: "여성 커트", price: 28000, durationMin: 60, description: "샴푸 · 드라이 포함" },
  { id: "s2", category: "커트", name: "남성 커트", price: 22000, durationMin: 30, description: "샴푸 · 스타일링 포함" },
  { id: "s3", category: "커트", name: "앞머리 커트", price: 8000, durationMin: 30, description: "10분 내외 간단 정리" },
  { id: "s4", category: "펌", name: "볼륨 매직", price: 150000, durationMin: 180, description: "기장 추가 시 별도 상담" },
  { id: "s5", category: "펌", name: "셋팅 펌", price: 130000, durationMin: 150, description: "커트 포함" },
  { id: "s6", category: "펌", name: "남성 다운펌", price: 30000, durationMin: 60, description: "옆 · 뒷머리" },
  { id: "s7", category: "컬러", name: "전체 염색", price: 90000, durationMin: 120, description: "기본 기장 기준" },
  { id: "s8", category: "컬러", name: "뿌리 염색", price: 55000, durationMin: 90, description: "2cm 이내" },
  { id: "s9", category: "케어", name: "두피 스케일링", price: 40000, durationMin: 60, description: "두피 진단 포함" },
  { id: "s10", category: "케어", name: "클리닉 트리트먼트", price: 50000, durationMin: 60, description: "손상모 집중 케어" },
];

export const seedDesigners: Designer[] = [
  {
    id: "d1",
    name: "한결",
    role: "원장",
    intro: "얼굴형과 모질에 맞춘 커트로, 손질 없이도 예쁜 머리를 만듭니다.",
    specialties: ["레이어드 커트", "볼륨 매직"],
    offWeekdays: [],
  },
  {
    id: "d2",
    name: "서윤",
    role: "실장",
    intro: "톤 하나로 인상이 바뀌는 컬러를 제안해 드려요.",
    specialties: ["컬러", "탈색"],
    offWeekdays: [3],
  },
  {
    id: "d3",
    name: "도현",
    role: "디자이너",
    intro: "남성 커트와 펌 전문. 다음 커트까지 형태가 오래 갑니다.",
    specialties: ["남성 커트", "다운펌"],
    offWeekdays: [0],
  },
];

export const seedSettings = (): Settings => ({
  notice: "연말 시즌 예약이 몰리고 있어요. 원하시는 시간이 있다면 미리 예약해 주세요.",
  noticeVisible: true,
  holidays: [addDays(today(), 9)],
  closedWeekdays: [1], // 매주 월요일 정기 휴무
  openTime: "10:00",
  closeTime: "20:00",
});

const names = ["김민지", "이서준", "박하은", "최지훈", "정유나", "강도윤", "윤채원", "임시우", "한소율", "오지안"];
const phones = ["010-2345-6789", "010-3456-7890", "010-4567-8901", "010-5678-9012", "010-6789-0123", "010-7890-1234", "010-8901-2345", "010-9012-3456", "010-1234-5678", "010-1357-2468"];

/** 오늘 기준으로 앞뒤 며칠 동안 예약이 차 있는 상태를 만든다 */
export const seedReservations = (settings: Settings): Reservation[] => {
  const plan: [number, string, string, string, Reservation["status"]][] = [
    // [dayOffset, time, serviceId, designerId, status]
    [-1, "11:00", "s1", "d1", "confirmed"],
    [-1, "14:00", "s7", "d2", "confirmed"],
    [0, "10:30", "s2", "d3", "confirmed"],
    [0, "12:00", "s4", "d1", "confirmed"],
    [0, "13:00", "s8", "d2", "pending"],
    [0, "16:00", "s6", "d3", "pending"],
    [0, "17:30", "s1", "d2", "cancelled"],
    [1, "11:00", "s5", "d1", "pending"],
    [1, "15:00", "s2", "d3", "confirmed"],
    [2, "10:00", "s7", "d2", "pending"],
    [2, "14:30", "s1", "d1", "pending"],
    [3, "13:00", "s9", "d1", "confirmed"],
    [4, "18:00", "s2", "d3", "pending"],
  ];
  const isOpen = (d: string) =>
    !settings.closedWeekdays.includes(weekdayOf(d)) && !settings.holidays.includes(d);
  // k번째 영업일 (0 = 오늘 또는 다음 영업일, 음수 = 지난 영업일)
  const openDay = (k: number) => {
    let d = today();
    while (!isOpen(d)) d = addDays(d, 1);
    const step = k < 0 ? -1 : 1;
    for (let n = 0; n < Math.abs(k); ) {
      d = addDays(d, step);
      if (isOpen(d)) n++;
    }
    return d;
  };
  const svc = Object.fromEntries(seedServices.map((s) => [s.id, s]));
  return plan
    .map(([off, time, serviceId, designerId, status], i) => ({
      id: `R${String(1001 + i)}`,
      serviceId,
      designerId,
      date: openDay(off),
      time,
      durationMin: svc[serviceId].durationMin,
      customerName: names[i % names.length],
      phone: phones[i % phones.length],
      memo: i % 4 === 0 ? "주차 가능한가요?" : "",
      status,
      createdAt: new Date(Date.now() - (14 - i) * 3600_000).toISOString(),
    }))
    .filter((r) => {
      const wd = weekdayOf(r.date);
      const designer = seedDesigners.find((d) => d.id === r.designerId)!;
      return (
        !settings.closedWeekdays.includes(wd) &&
        !designer.offWeekdays.includes(wd) &&
        !settings.holidays.includes(r.date)
      );
    });
};
