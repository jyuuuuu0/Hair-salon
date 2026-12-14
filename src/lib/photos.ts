/**
 * 모든 사진은 Unsplash License(상업적 이용 무료, 출처 표기 의무 없음) 사진입니다.
 * https://unsplash.com/license
 */
export const photo = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;

export const PHOTOS = {
  heroStylist: "1774660810725-fb04e002003d", // Alexander Mass
  interiorArch: "1781450090585-1a511b7066d9", // Barney Goodman
  interiorWide: "1633681926035-ec1ac984418a", // Benyamin Bohlouli
  scissors: "1700760934268-8aa0ef52ce0a", // Farhad Ibrahimzade
  blonde: "1554519934-e32b1629d9ee", // Jessie Dee Dabrowski
  brush: "1734111719430-fe4a3973f8af", // Jenna Oslin
  shampoo: "1634449571010-02389ed0f9b0", // Lindsay Cash
  curl: "1560869713-7d0a29430803", // Baylee Gramling
  comb: "1761931403671-d020a14928d9", // Josh Marty
  stylistSmile: "1562322140-8baeececf3df", // Adam Winger
  barber: "1605497788044-5a32c7078486", // delfina pan
  blowdry: "1580618672591-eb180b1a973f", // Adam Winger
} as const;

export const DESIGNER_PHOTO: Record<string, string> = {
  d1: PHOTOS.stylistSmile,
  d2: PHOTOS.heroStylist,
  d3: PHOTOS.barber,
};

export const CATEGORY_PHOTO: Record<string, string> = {
  커트: PHOTOS.comb,
  펌: PHOTOS.curl,
  컬러: PHOTOS.blonde,
  케어: PHOTOS.shampoo,
};

export const PHOTO_CREDITS = [
  "Alexander Mass", "Barney Goodman", "Benyamin Bohlouli", "Farhad Ibrahimzade", "Jessie Dee Dabrowski",
  "Jenna Oslin", "Lindsay Cash", "Baylee Gramling", "Josh Marty", "Adam Winger", "delfina pan",
];
