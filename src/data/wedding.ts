// 이름과 사진은 준비된 뒤 이 파일에서 바꾸세요. 사진은 public/photos/에 넣습니다.
// 이 저장소는 공개입니다. 전화번호와 계좌번호는 여기에 적지 마세요. 지워도 git 기록에 남습니다.
export const wedding = {
  names: ["장영걸", "김지현"],
  // 부모님 성함(초대 글 아래). child와 부모님 중 한 분 이상을 채운 줄만 나타납니다.
  parents: [
    { father: "", mother: "", relation: "아들", child: "" },
    { father: "", mother: "", relation: "딸", child: "" },
  ],
  date: "2027-05-09T11:00:00+09:00",
  venue: "채플웨딩홀 아벤티움",
  city: "서울",
  hall: "브라운스톤서울 3층",
  address: "서울특별시 중구 청파로 464",
  venuePhone: "02-313-2480",
  locationSource: "https://www.aventium.co.kr/about.php#directions",
  locationChecked: "2026-12-24",
  // 카카오톡 공유: Kakao Developers 앱의 JavaScript 키(공개용). 비어 있으면 기기 기본 공유창이나 링크 복사로 동작합니다.
  kakaoJsKey: "312172a44426531a1c81d591b7c933bb",
  // 예식 달의 공휴일(일). 2027년 5월 1일 노동절, 3일 대체공휴일(노동절), 5일 어린이날, 13일 부처님오신날(천문연구원 2027 달력).
  holidays: [1, 3, 5, 13],
  heroPhoto: "/images/red-thread-cover.webp",
  // public/music/ 안에 음원을 넣은 뒤 /music/파일명.mp3를 지정합니다.
  music: { src: "/music/carefree-kevin-macleod.mp3", title: "Carefree — Kevin MacLeod", youtubeId: "" },
  photos: [
    { src: "/photos/main-sofa.webp", alt: "소파에 나란히 앉아 웃는 두 사람" },
    { src: "/photos/lift.webp", alt: "신랑이 신부를 안아 올리고 둘이 웃는 사진" },
    { src: "/photos/bouquet.webp", alt: "부케를 든 신부와 신랑이 마주 보며 웃는 사진" },
    { src: "/photos/pine.webp", alt: "소나무 창가에 나란히 앉아 웃는 두 사람" },
    { src: "/photos/veil.webp", alt: "베일을 함께 들고 웃는 두 사람" },
    { src: "/photos/standing.webp", alt: "예복을 입고 나란히 선 두 사람" },
    { src: "/photos/sky.jpg", alt: "파란 하늘 아래 부케를 들고 안은 두 사람" },
    { src: "/photos/gown-sofa.jpg", alt: "드레스 자락을 펼치고 소파에 앉은 신부와 곁에 앉은 신랑" },
    { src: "/photos/garden.jpg", alt: "정원에서 손을 잡고 걷는 두 사람" },
    { src: "/photos/bride-sofa.jpg", alt: "부케 옆 소파에 기대 웃는 신부" },
  ] as { src: string; alt: string }[],
  invitation: [
    "서로의 일상에 가장 가까운 사람이 되어",
    "이제 같은 방향으로 걸어가려 합니다.",
    "",
    "저희의 새로운 시작에 함께해 주세요.",
  ],
  // 감사 화면으로 바뀌는 시각. 식사 중인 하객이 주차 안내를 볼 수 있게 저녁으로 둡니다. 주소 끝 ?after 로 미리 보기.
  thanksFrom: "2027-05-09T18:00:00+09:00",
  // 감사 화면의 글. 빈 줄은 문단 사이 간격입니다.
  thanks: [
    "보내 주신 걸음과 마음 덕분에",
    "따뜻한 하루를 보냈습니다.",
    "",
    "오래 기억하며 잘 살겠습니다.",
  ],
  // 예식 후 카카오톡으로 새로 공유할 때 카드 설명
  thanksShare: "함께해 주셔서 고맙습니다. 그날의 인사와 사진을 전합니다.",
  // 확인된 정보만 입력하면 해당 안내가 나타납니다. 식사 안내도 같은 형식으로 한 항목을 더하면 됩니다.
  transport: [
    { title: "지하철", summary: "충정로역 4번 출구", badges: [{ text: "도보 약 5분" }], text: "2·5호선 충정로역 4번 출구에서 약 70m 직진한 뒤 횡단보도를 건너 브라운스톤서울 3층으로 오세요.\n\n1·4호선 서울역에서는 15번 출구 기준 도보 약 14분입니다. 서부광장으로 나와 한국경제신문사 방향으로 이동하면 맞은편에 있습니다." },
    { title: "버스", summary: "한국경제신문사 정류장 하차", text: "한국경제신문사 정류장(02516·02108·02109)을 이용해 주세요.\n\n간선 370 · 603\n지선 7011 · 7013A · 7013B · 7017\n마을 서대문06\n\n근처 서소문고가 공사로 길이 막히거나 노선이 바뀔 수 있으니, 출발 전 지도 앱에서 확인해 주세요." },
    { title: "자가용 · 주차", summary: "본관 · 별관 주차장", badges: [{ text: "무료 2시간", key: true }, { text: "연회장 앞 정산" }], highlights: ["무료 주차 2시간", "연회장 앞에서 주차 정산"], text: "본관 주차장\n브라운스톤서울 · 중구 청파로 464\n\n별관 주차장\n서소문공원 · 중구 칠패로 5\n\n예식장 공식 약도는 별관 주차장 이용도 안내하고 있습니다. 도착 후 현장 안내에 따라 주차해 주세요.\n\n근처 서소문고가 공사로 길이 막히거나 우회할 수 있습니다. 조금 여유 있게 출발해 주세요." },
  ] as { title: string; summary: string; text: string; badges?: { text: string; key?: boolean }[]; highlights?: string[] }[],
  // 건물 앞 카카오맵 로드뷰. 좌표는 네이버 지오코딩(청파로 464 브라운스톤서울) 결과입니다.
  roadviewUrl: "https://map.kakao.com/link/roadview/37.5608188,126.9682259",
  // 지도 바로 아래 세 칸 요약. icon: train | walk | parking
  quickFacts: [
    { icon: "train", value: "5분", label: "충정로역\n4번 출구" },
    { icon: "walk", value: "14분", label: "서울역에서\n걸어서" },
    { icon: "parking", value: "2시간", label: "무료 주차\n본관·별관" },
  ] as { icon: "train" | "walk" | "parking"; value: string; label: string }[],
  atmBadges: [{ text: "1층 편의점" }] as { text: string; key?: boolean }[],
  nearbyAtms: [
    { name: "1층 이마트24 외부 ATM", mapLabel: "이마트24 외부 ATM", address: "서울특별시 중구 청파로 464", road: "청파로 464", detail: "이마트24 중림점 앞 · 청파로 464", query: "이마트24 중림점" },
    { name: "우리은행 ATM 한경미디어지점", mapLabel: "우리은행 ATM", address: "서울특별시 중구 청파로 463", road: "청파로 463", detail: "한국경제신문사 · 청파로 463", query: "우리은행 ATM 한경미디어지점" },
  ],
  // 공개 저장소이므로 실제 번호를 넣지 않습니다(README의 "연락처와 계좌").
  contacts: [] as { label: string; phone: string }[],
  // 마음 전하실 곳: 채운 사람만 하객에게 보이고, 아무도 없으면 섹션을 숨깁니다. 실제 계좌는 여기에 넣지 않습니다(README의 "연락처와 계좌").
  accounts: [
    { side: "신랑측", people: [
      { role: "신랑", name: "", bank: "", number: "" },
      { role: "아버지", name: "", bank: "", number: "" },
      { role: "어머니", name: "", bank: "", number: "" },
    ] },
    { side: "신부측", people: [
      { role: "신부", name: "", bank: "", number: "" },
      { role: "아버지", name: "", bank: "", number: "" },
      { role: "어머니", name: "", bank: "", number: "" },
    ] },
  ] as { side: string; people: { role: string; name: string; bank: string; number: string }[] }[],
};
