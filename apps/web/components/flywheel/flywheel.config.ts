import { handDrawnArrow, type Point } from "./geometry";

/*
 * 좌표계는 레퍼런스 이미지(references/flywheel-reference.png, 1448×1086)의 픽셀 좌표다.
 * 원, KEVIN, 글자 모양은 레퍼런스에서 측정한 값이고, 메뉴 위치와 화살표는 6개 메뉴에 맞게
 * 다시 배치했다 (원 둘레를 정확히 60°씩 나누지 않고 손으로 놓은 듯 조금씩 어긋나게).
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
    x: 1200,
    y: 600,
    rotate: 2,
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
    id: "magazine",
    text: "MAGAZINE",
    href: "/magazine",
    ariaLabel: "Magazine",
    x: 880,
    y: 935,
    rotate: -3,
    // 레퍼런스에 없는 메뉴라, 레퍼런스 손글씨 중 같은 글자(M, A, G, I, N, E)의 크기를
    // 가져와 1.08배로 조합했다. Z는 비슷한 크기로 맞췄다.
    letters: [
      ["M", -190, -26, -142, 17],
      ["A", -134, -33, -86, 20],
      ["G", -82, -35, -38, 14],
      ["A", -28, -34, 23, 22],
      ["Z", 28, -32, 69, 18],
      ["I", 78, -29, 89, 16],
      ["N", 98, -20, 147, 21],
      ["E", 154, -31, 191, 19],
    ],
  },
  {
    id: "collections",
    text: "COLLECTIONS",
    href: "/collections",
    ariaLabel: "Collections",
    x: 330,
    y: 840,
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
    id: "about",
    text: "ABOUT",
    href: "/about",
    ariaLabel: "About",
    x: 215,
    y: 480,
    rotate: -8,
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
  Z: [-2.7, 75.2, 58.5, 0.3],
};

export interface FlywheelArrow {
  from: string;
  to: string;
  /** 화살표 몸통이 지나는 점 */
  shaft: readonly Point[];
  tip: Point;
  wings: readonly [Point, Point];
}

/**
 * 화살표 하나: from 메뉴 끝에서 to 메뉴 앞까지.
 * bend는 바깥쪽(원 반대쪽)으로 휘는 정도, wobble은 손으로 그린 듯한 미세한 흔들림.
 */
interface ArrowSpec {
  from: string;
  to: string;
  start: Point;
  tip: Point;
  bend: number;
  wobble?: number;
}

function buildArrows(specs: readonly ArrowSpec[]): FlywheelArrow[] {
  return specs.map(({ from, to, start, tip, bend, wobble }) => ({
    from,
    to,
    ...handDrawnArrow(start, tip, bend, wobble),
  }));
}

export interface FlywheelLayout {
  name: "desktop" | "mobile";
  viewBox: { x: number; y: number; width: number; height: number };
  circle: { cx: number; cy: number; scale: number };
  /** 메뉴 위치 변경 (없으면 NODES/CENTER의 값). scale은 글자 크기 배율 */
  nodes?: Record<string, { x: number; y: number; scale?: number }>;
  /** 시계 방향으로 메뉴를 잇는 화살표 (NODES 순서) */
  arrows: readonly FlywheelArrow[];
}

export const DESKTOP_LAYOUT: FlywheelLayout = {
  name: "desktop",
  viewBox: VIEW_BOX,
  circle: { cx: CIRCLE.cx, cy: CIRCLE.cy, scale: 1 },
  arrows: buildArrows([
    { from: "projects", to: "playground", start: [674, 76], tip: [805, 98], bend: 12, wobble: 1 },
    {
      from: "playground",
      to: "experiments",
      start: [1150, 228],
      tip: [1205, 538],
      bend: 38,
      wobble: 1.5,
    },
    {
      from: "experiments",
      to: "magazine",
      start: [1170, 662],
      tip: [1104, 886],
      bend: 36,
      wobble: 1.5,
    },
    {
      from: "magazine",
      to: "collections",
      start: [652, 954],
      tip: [548, 893],
      bend: 18,
      wobble: 1,
    },
    { from: "collections", to: "about", start: [150, 790], tip: [162, 560], bend: 38, wobble: 1.5 },
    { from: "about", to: "projects", start: [222, 416], tip: [290, 178], bend: 40, wobble: 1.5 },
  ]),
};

const MOBILE_CIRCLE = { cx: 390, cy: 760, scale: 0.78 };

export const MOBILE_LAYOUT: FlywheelLayout = {
  name: "mobile",
  viewBox: { x: -5, y: 70, width: 790, height: 1290 },
  circle: MOBILE_CIRCLE,
  nodes: {
    // KEVIN은 원과 함께 줄어들고, 원 중심에서 같은 위치를 유지한다.
    home: {
      x: MOBILE_CIRCLE.cx + (CENTER.x - CIRCLE.cx) * MOBILE_CIRCLE.scale,
      y: MOBILE_CIRCLE.cy + (CENTER.y - CIRCLE.cy) * MOBILE_CIRCLE.scale,
      scale: MOBILE_CIRCLE.scale,
    },
    projects: { x: 215, y: 170 },
    playground: { x: 570, y: 330 },
    experiments: { x: 545, y: 1040 },
    magazine: { x: 480, y: 1300 },
    collections: { x: 235, y: 1170 },
    about: { x: 125, y: 585 },
  },
  arrows: buildArrows([
    { from: "projects", to: "playground", start: [395, 112], tip: [458, 248], bend: 22, wobble: 1 },
    {
      from: "playground",
      to: "experiments",
      start: [725, 398],
      tip: [702, 983],
      bend: 30,
      wobble: 1.5,
    },
    {
      from: "experiments",
      to: "magazine",
      start: [705, 1097],
      tip: [700, 1236],
      bend: 18,
      wobble: 1,
    },
    {
      from: "magazine",
      to: "collections",
      start: [256, 1300],
      tip: [212, 1226],
      bend: 14,
      wobble: 1,
    },
    { from: "collections", to: "about", start: [45, 1120], tip: [55, 650], bend: 22, wobble: 1.5 },
    { from: "about", to: "projects", start: [95, 532], tip: [72, 258], bend: 18, wobble: 1 },
  ]),
};
