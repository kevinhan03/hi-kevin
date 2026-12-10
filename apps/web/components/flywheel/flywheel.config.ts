import type { Point } from "./geometry";

/*
 * 플라이휠의 모든 좌표는 레퍼런스 이미지(references/flywheel-reference.png, 1448×1086)의
 * 픽셀 좌표를 그대로 쓴다. 레퍼런스에서 측정한 값이므로, 위치를 바꿀 때는 이미지와
 * 겹쳐 보며 조정한다.
 */

/** 화면에 보이는 영역 (레퍼런스의 여백을 조금 잘라 플라이휠을 더 크게 보이게 한다) */
export const VIEW_BOX = { x: 56, y: 36, width: 1388, height: 1000 } as const;

export const STROKE = {
  /** 화살표와 원 테두리 굵기 */
  line: 8.5,
  /** 마우스를 올렸을 때 연결된 화살표 굵기 */
  lineActive: 12,
  /** 손글씨 폰트를 마커 굵기로 보이게 하는 외곽선 */
  text: 3.6,
} as const;

export const CIRCLE = {
  cx: 689.5,
  cy: 547.5,
  /** 0°(오른쪽)부터 시계 방향으로 15°마다 잰 테두리 반지름 */
  radii: [
    245.5, 247, 247.5, 249, 251.5, 252, 250, 248, 246, 244, 242.5, 244.5, 246.5, 249, 251, 250,
    249.5, 249, 251, 251, 249.5, 248, 248, 247.5,
  ],
  /** 레퍼런스에서 추출한 색: 왼쪽 위 노랑 → 오른쪽 아래 주황 (가운데쯤에서 빠르게 바뀜) */
  fillFrom: "#FEC948",
  fillTo: "#FCAA3B",
} as const;

/**
 * 글자 하나: [문자, 왼쪽, 위, 오른쪽, 아래].
 * 좌표는 메뉴 중심(x, y)을 원점으로 메뉴 기울기만큼 회전한 좌표계에서 잰 값이며,
 * 레퍼런스 이미지의 각 글자를 픽셀 덩어리로 분리해 측정했다.
 * 폰트의 같은 글자를 이 상자에 맞춰 늘이거나 줄여서 그린다.
 * (예외) 레퍼런스의 I는 비스듬한 획이라 상자가 넓게 잡혀서, 실제 획 폭(약 10)으로 좁혔다.
 */
export type Letter = readonly [
  char: string,
  left: number,
  top: number,
  right: number,
  bottom: number,
];

export interface FlywheelLabel {
  id: string;
  /** 화면에 보이는 글자 (letters와 같은 순서) */
  text: string;
  href: string;
  /** 스크린 리더가 읽을 이름 */
  ariaLabel: string;
  /** 메뉴 중심 */
  x: number;
  y: number;
  /** 기울기 (도, 시계 방향 +) */
  rotate: number;
  letters: readonly Letter[];
}

export const CENTER: FlywheelLabel = {
  id: "home",
  text: "KEVIN",
  href: "/",
  ariaLabel: "Kevin 홈",
  x: 697,
  y: 540.5,
  rotate: 0,
  letters: [
    ["K", -170, -62, -89, 62],
    ["E", -84, -39, -21, 47],
    ["V", -10, -43, 47, 32],
    ["I", 64, -41, 76, 33],
    ["N", 101, -52, 170, 40],
  ],
};

/** 시계 방향 순서. 화살표는 이 순서대로 다음 항목을 가리킨다. */
export const NODES: readonly FlywheelLabel[] = [
  {
    id: "projects",
    text: "PROJECTS",
    href: "/projects",
    ariaLabel: "Projects",
    x: 481,
    y: 119,
    rotate: -13,
    letters: [
      ["P", -156, -34, -115, 24],
      ["R", -116, -24, -75, 27],
      ["O", -74, -16, -41, 19],
      ["J", -38, -27, -4, 25],
      ["E", 3, -30, 40, 19],
      ["C", 45, -27, 79, 14],
      ["T", 85, -29, 128, 18],
      ["S", 123, -24, 160, 24],
    ],
  },
  {
    id: "playground",
    text: "PLAYGROUND",
    href: "/play",
    ariaLabel: "Playground",
    x: 1030,
    y: 157,
    rotate: 8,
    letters: [
      ["P", -193, -34, -153, 19],
      ["L", -154, -32, -124, 16],
      ["A", -120, -35, -82, 11],
      ["Y", -77, -41, -42, 11],
      ["G", -42, -38, -1, 7],
      ["R", 2, -43, 41, 8],
      ["O", 41, -30, 72, 5],
      ["U", 75, -31, 110, 8],
      ["N", 109, -26, 154, 14],
      ["D", 153, -21, 195, 24],
    ],
  },
  {
    id: "experiments",
    text: "EXPERIMENTS",
    href: "/experiments",
    ariaLabel: "Experiments",
    x: 1192,
    y: 400,
    rotate: 0,
    letters: [
      ["E", -222, -22, -187, 26],
      ["X", -176, -22, -143, 23],
      ["P", -135, -30, -100, 19],
      ["E", -96, -30, -63, 16],
      ["R", -57, -30, -22, 17],
      ["I", -9.5, -27, 0.5, 15],
      ["M", 10, -23, 54, 17],
      ["E", 61, -27, 94, 18],
      ["N", 99, -21, 144, 17],
      ["T", 147, -22, 190, 22],
      ["S", 184, -17, 222, 29],
    ],
  },
  {
    id: "journal",
    text: "JOURNAL",
    href: "/journal",
    ariaLabel: "Journal",
    x: 1189,
    y: 705,
    rotate: -1,
    letters: [
      ["J", -172, -38, -122, 30],
      ["O", -117, -24, -86, 17],
      ["U", -79, -29, -42, 12],
      ["R", -30, -34, 6, 16],
      ["N", 20, -34, 67, 13],
      ["A", 68, -33, 112, 16],
      ["L", 128, -33, 171, 21],
    ],
  },
  {
    id: "explore",
    text: "EXPLORE",
    href: "/explore",
    ariaLabel: "Explore",
    x: 761,
    y: 964,
    rotate: -3,
    letters: [
      ["E", -172, -30, -125, 32],
      ["X", -117, -22, -76, 29],
      ["P", -65, -28, -23, 26],
      ["L", -23, -23, 11, 27],
      ["O", 19, -16, 57, 26],
      ["R", 71, -30, 111, 26],
      ["E", 124, -30, 172, 24],
    ],
  },
  {
    id: "collections",
    text: "COLLECTIONS",
    href: "/collections",
    ariaLabel: "Collections",
    x: 300,
    y: 820,
    rotate: -2.4,
    letters: [
      ["C", -213, -26, -170, 23],
      ["O", -158, -17, -126, 18],
      ["L", -124, -21, -93, 21],
      ["L", -87, -22, -55, 19],
      ["E", -48, -25, -14, 21],
      ["C", -7, -22, 25, 16],
      ["T", 30, -25, 70, 20],
      ["I", 73, -23, 83, 18],
      ["O", 91, -14, 125, 18],
      ["N", 133, -17, 178, 20],
      ["S", 179, -20, 213, 25],
    ],
  },
  {
    id: "ideas",
    text: "IDEAS",
    href: "/ideas",
    ariaLabel: "Ideas",
    x: 205,
    y: 548,
    rotate: -6,
    letters: [
      ["I", -110.5, -21, -100.5, 31],
      ["D", -79, -18, -39, 31],
      ["E", -28, -23, 11, 27],
      ["A", 18, -23, 62, 23],
      ["S", 68, -27, 108, 28],
    ],
  },
  {
    id: "about",
    text: "ABOUT",
    href: "/about",
    ariaLabel: "About",
    x: 241,
    y: 301,
    rotate: -11,
    letters: [
      ["A", -121, -27, -74, 25],
      ["B", -58, -23, -22, 27],
      ["O", -17, -9, 19, 27],
      ["U", 26, -10, 68, 27],
      ["T", 74, -11, 120, 35],
    ],
  },
];

/**
 * Architects Daughter 글자의 실제 잉크 범위 (글자 크기 100 기준):
 * [원점 왼쪽으로 나간 폭, 원점 오른쪽 끝, 기준선 위 높이, 기준선 아래 깊이].
 * 브라우저 canvas measureText로 측정했다. 폰트를 바꾸면 다시 측정해야 한다.
 */
export const GLYPHS: Record<string, readonly [number, number, number, number]> = {
  A: [-2.5, 62.3, 68.2, 1.5],
  B: [-2.9, 69.1, 66.4, 0.7],
  C: [-2.1, 68.8, 64.9, 0.1],
  D: [-3.7, 62.4, 62.5, -0.6],
  E: [-2.9, 57.2, 62.3, 0],
  G: [-2.1, 67.2, 63.7, 6.3],
  I: [-2.5, 10.3, 56.8, 0.1],
  J: [-0.9, 50.6, 61.5, 0.9],
  K: [-4.2, 59.5, 70.3, 0],
  L: [-5.4, 67.6, 67, -1.4],
  M: [-2.7, 79.3, 66.6, -0.2],
  N: [-2.4, 59.4, 70.2, 0.8],
  O: [-2.1, 63.9, 59.3, -1.4],
  P: [-3.7, 62.2, 60, 0.2],
  R: [-4.5, 66.7, 64, 1.2],
  S: [-1.5, 60.9, 59.4, 0.1],
  T: [0, 62.3, 56.6, 0],
  U: [-2, 52.1, 59.7, 0.2],
  V: [-1.1, 61.1, 65.6, 0.4],
  X: [-2.6, 57.7, 61.6, -0.1],
  Y: [-2.7, 51.8, 65, 1.8],
};

export interface FlywheelArrow {
  from: string;
  to: string;
  /** 화살표 몸통이 지나는 점 (레퍼런스에서 측정) */
  shaft: readonly Point[];
  tip: Point;
  wings: readonly [Point, Point];
}

export const ARROWS: readonly FlywheelArrow[] = [
  {
    from: "projects",
    to: "playground",
    // 시작점을 레퍼런스보다 8 단위 오른쪽으로: PROJECTS가 커져도 S에 닿지 않도록
    shaft: [
      [677, 80],
      [690, 80],
      [700, 80],
      [716, 80],
      [731, 82],
      [747, 85],
      [763, 88],
      [779, 92],
      [796, 96],
      [812, 100],
    ],
    tip: [814, 100],
    wings: [
      [776, 71],
      [775, 119],
    ],
  },
  {
    from: "playground",
    to: "experiments",
    shaft: [
      [1119, 207],
      [1131, 215],
      [1144, 228],
      [1155, 240],
      [1165, 255],
      [1174, 272],
      [1182, 289],
      [1189, 307],
      [1193, 325],
      [1196, 344],
    ],
    tip: [1197, 346],
    wings: [
      [1172, 321],
      [1219, 310],
    ],
  },
  {
    from: "experiments",
    to: "journal",
    shaft: [
      [1245, 450],
      [1247, 470],
      [1248, 495],
      [1247, 520],
      [1243, 540],
      [1238, 556],
      [1232, 572],
      [1225, 590],
      [1216, 607],
      [1207, 625],
      [1200, 640],
    ],
    tip: [1199, 642],
    wings: [
      [1190, 598],
      [1237, 621],
    ],
  },
  {
    from: "journal",
    to: "explore",
    shaft: [
      [1158, 751],
      [1151, 770],
      [1143, 785],
      [1132, 800],
      [1120, 816],
      [1107, 832],
      [1093, 848],
      [1078, 864],
      [1062, 877],
      [1045, 889],
      [1026, 900],
      [1006, 909],
      [985, 917],
      [958, 926],
    ],
    tip: [956, 927],
    wings: [
      [987, 893],
      [1003, 939],
    ],
  },
  {
    from: "explore",
    to: "collections",
    shaft: [
      [550, 983],
      [530, 984],
      [510, 982],
      [490, 980],
      [468, 976],
      [445, 968],
      [423, 960],
      [400, 951],
      [380, 941],
      [364, 931],
      [350, 919],
      [338, 906],
      [326, 893],
      [316, 880],
      [306, 870],
    ],
    tip: [303, 867],
    wings: [
      [341, 877],
      [302, 907],
    ],
  },
  {
    from: "collections",
    to: "ideas",
    shaft: [
      [226, 771],
      [218, 756],
      [208, 741],
      [200, 724],
      [194, 708],
      [189, 692],
      [185, 676],
      [182, 660],
      [179, 644],
      [177, 628],
      [176, 612],
      [176, 603],
    ],
    tip: [176, 601],
    wings: [
      [156, 636],
      [202, 628],
    ],
  },
  {
    from: "ideas",
    to: "about",
    shaft: [
      [135, 497],
      [135, 480],
      [136, 463],
      [140, 446],
      [146, 430],
      [153, 415],
      [161, 401],
      [169, 387],
      [177, 372],
      [186, 358],
    ],
    tip: [187, 357],
    wings: [
      [148, 381],
      [197, 395],
    ],
  },
  {
    from: "about",
    to: "projects",
    shaft: [
      [199, 257],
      [206, 240],
      [220, 221],
      [236, 205],
      [253, 192],
      [268, 182],
      [284, 174],
      [296, 170],
      [304, 168],
    ],
    // 레퍼런스보다 8 단위 짧게: 마우스를 올려 PROJECTS가 커져도 P에 닿지 않도록
    tip: [306, 168],
    wings: [
      [271, 162],
      [288, 198],
    ],
  },
];

/**
 * 화면 배치. 데스크톱은 레퍼런스 좌표를 그대로 쓰고,
 * 모바일(폭 640px 이하)은 같은 글자·화살표를 세로로 다시 배치한다.
 * 글자 모양과 기울기, 화살표의 손그림 곡선은 두 배치가 같다.
 */
export interface FlywheelLayout {
  name: "desktop" | "mobile";
  viewBox: { x: number; y: number; width: number; height: number };
  circle: { cx: number; cy: number; scale: number };
  /** 메뉴 위치 변경 (없으면 NODES/CENTER의 값). scale은 글자 크기 배율 */
  nodes?: Record<string, { x: number; y: number; scale?: number }>;
  /** 화살표 시작점과 끝점 변경 ("from-to" 키, 없으면 ARROWS의 값) */
  arrows?: Record<string, { start: Point; tip: Point }>;
}

export const DESKTOP_LAYOUT: FlywheelLayout = {
  name: "desktop",
  viewBox: VIEW_BOX,
  circle: { cx: CIRCLE.cx, cy: CIRCLE.cy, scale: 1 },
};

const MOBILE_CIRCLE = { cx: 390, cy: 760, scale: 0.78 };

export const MOBILE_LAYOUT: FlywheelLayout = {
  name: "mobile",
  viewBox: { x: -5, y: 20, width: 790, height: 1440 },
  circle: MOBILE_CIRCLE,
  nodes: {
    // KEVIN은 원과 함께 줄어들고, 원 중심에서 같은 위치를 유지한다.
    home: {
      x: MOBILE_CIRCLE.cx + (CENTER.x - CIRCLE.cx) * MOBILE_CIRCLE.scale,
      y: MOBILE_CIRCLE.cy + (CENTER.y - CIRCLE.cy) * MOBILE_CIRCLE.scale,
      scale: MOBILE_CIRCLE.scale,
    },
    projects: { x: 200, y: 110 },
    playground: { x: 575, y: 270 },
    experiments: { x: 540, y: 495 },
    journal: { x: 585, y: 1020 },
    explore: { x: 570, y: 1400 },
    collections: { x: 240, y: 1240 },
    ideas: { x: 150, y: 1065 },
    about: { x: 165, y: 440 },
  },
  arrows: {
    "projects-playground": { start: [375, 72], tip: [455, 200] },
    "playground-experiments": { start: [740, 322], tip: [712, 450] },
    "experiments-journal": { start: [700, 540], tip: [690, 968] },
    "journal-explore": { start: [640, 1070], tip: [650, 1350] },
    "explore-collections": { start: [380, 1415], tip: [290, 1285] },
    "collections-ideas": { start: [110, 1200], tip: [118, 1112] },
    "ideas-about": { start: [95, 1022], tip: [100, 495] },
    "about-projects": { start: [125, 392], tip: [70, 180] },
  },
};
