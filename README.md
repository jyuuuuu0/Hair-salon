# 결 헤어 GYEOL HAIR — 미용실 예약 + 관리자 (포트폴리오 데모)

손님용 예약 사이트와 사장님용 관리자 페이지. DB 없이 **Mock API**로 동작합니다.

## 실행
```bash
npm install
npm run dev   # http://localhost:3000
```

## 화면
| 경로 | 설명 |
|---|---|
| `/` | 살롱 소개 · 디자이너 · 가격표 · 공지 배너 |
| `/booking` | 시술 → 디자이너 → 날짜·시간 → 정보 입력 → 완료 |
| `/booking/check` | 연락처로 예약 조회 · 취소 (체험용: 010-2345-6789) |
| `/admin/login` | 관리자 로그인 (admin@gyeolhair.kr / gyeol1234) |
| `/admin` | 주간 달력 + 날짜별 예약 목록, 확정 · 취소 · 되돌리기 |
| `/admin/prices` | 시술 이름 · 가격 · 소요시간 수정, 추가 · 삭제 |
| `/admin/settings` | 공지 배너, 영업시간, 정기 휴무 요일, 임시 휴무일 |

## 기능 포인트
- 이미 예약된 시간은 **시술 소요시간까지 계산해서** 선택 불가 (3시간 펌이면 뒤 슬롯도 막힘)
- 마감 시간 안에 끝나지 않는 시간, 지난 시간도 자동으로 막힘
- 정기 휴무 · 임시 휴무 · 디자이너 개인 휴무일은 달력에서 비활성화
- 동시에 같은 시간 예약 시 409 응답 → 시간 다시 선택하도록 안내
- 관리자에서 바꾼 가격 · 공지 · 휴무일이 손님 화면에 바로 반영
- 로그인하지 않으면 관리자 페이지 접근 불가 (401)

## Mock API
`src/lib/api.ts` — 모든 요청이 350~800ms 지연 후 응답하고, 브라우저 콘솔에 `POST /api/reservations 200 · 512ms` 형태로 로그가 찍힙니다.
데이터는 브라우저 localStorage에 저장되고, 관리자 사이드바의 **데모 초기화**로 처음 상태로 돌릴 수 있어요.
실제 백엔드(Supabase 등)를 붙일 때는 이 파일의 함수 내부만 바꾸면 됩니다.

## 디자인
- 웜 뉴트럴 팔레트 (아이보리 `#FAF7F2` · 에스프레소 `#1B1916` · 브론즈 포인트 `#8A6A4F`)
- 영문 세리프(Cormorant Garamond) + 한글 Pretendard 조합
- 애니메이션 (Motion): 히어로 텍스트 라인 리빌, 이미지 커튼 리빌, 패럴랙스, 무한 마키, 시술 탭 전환, 예약 단계 슬라이드, 완료 체크 드로잉
- `prefers-reduced-motion` 설정 시 애니메이션 최소화

## 사진
모든 사진은 [Unsplash License](https://unsplash.com/license) (상업적 이용 무료) 사진이며 Unsplash CDN에서 불러옵니다.
Photographers: Alexander Mass, Barney Goodman, Benyamin Bohlouli, Farhad Ibrahimzade, Jessie Dee Dabrowski, Jenna Oslin, Lindsay Cash, Baylee Gramling, Josh Marty, Adam Winger, delfina pan — 목록은 `src/lib/photos.ts`

## 기술
Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Motion · Pretendard · Cormorant Garamond
