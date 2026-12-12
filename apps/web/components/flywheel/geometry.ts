export type Point = readonly [number, number];

// 좌표를 소수 첫째 자리로 반올림한다. 서버(Node.js)와 브라우저의 삼각함수 결과가
// 마지막 자리에서 달라 hydration 불일치가 나는 것을 막는다.
const r = (n: number) => Math.round(n * 10) / 10;

/**
 * 점들을 차례로 지나는 부드러운 곡선(Catmull-Rom → 3차 베지어)을 SVG path로 만든다.
 * 레퍼런스에서 측정한 점을 그대로 이으므로, 손으로 그린 선의 미세한 흔들림이 남는다.
 */
export function smoothPath(points: readonly Point[], closed = false): string {
  const n = points.length;
  const at = (i: number): Point =>
    closed ? points[(i + n) % n]! : points[Math.max(0, Math.min(n - 1, i))]!;
  const [x0, y0] = at(0);
  let d = `M${r(x0)} ${r(y0)}`;
  const segments = closed ? n : n - 1;
  for (let i = 0; i < segments; i++) {
    const [ax, ay] = at(i - 1);
    const [bx, by] = at(i);
    const [cx, cy] = at(i + 1);
    const [dx, dy] = at(i + 2);
    d += ` C${r(bx + (cx - ax) / 6)} ${r(by + (cy - ay) / 6)} ${r(cx - (dx - bx) / 6)} ${r(
      cy - (dy - by) / 6,
    )} ${r(cx)} ${r(cy)}`;
  }
  return closed ? `${d} Z` : d;
}

/** 중심과 각도별 반지름(15° 간격 등)으로 약간 불규칙한 손그림 원을 만든다. */
export function wobblyCircle(cx: number, cy: number, radii: readonly number[]): string {
  const step = (Math.PI * 2) / radii.length;
  const points = radii.map(
    (radius, i) => [cx + radius * Math.cos(i * step), cy + radius * Math.sin(i * step)] as const,
  );
  return smoothPath(points, true);
}

/** 펜으로 그린 열린 화살촉: 한쪽 날개 → 끝점 → 다른 쪽 날개 */
export function arrowHeadPath(tip: Point, wingA: Point, wingB: Point): string {
  return `M${r(wingA[0])} ${r(wingA[1])} L${r(tip[0])} ${r(tip[1])} L${r(wingB[0])} ${r(wingB[1])}`;
}

/**
 * 손그림 화살표를 만든다. start에서 tip까지 2차 곡선으로 잇고(bend만큼 진행 방향의
 * 왼쪽, 즉 시계 방향 플라이휠의 바깥쪽으로 휨), wobble만큼 손떨림을 더한다.
 * 화살촉은 양 날개의 길이와 각도를 조금 다르게 해서 손으로 그은 느낌을 낸다.
 */
export function handDrawnArrow(
  start: Point,
  tip: Point,
  bend: number,
  wobble = 0,
): { shaft: Point[]; tip: Point; wings: [Point, Point] } {
  const [sx, sy] = start;
  const [tx, ty] = tip;
  const length = Math.hypot(tx - sx, ty - sy);
  const nx = (ty - sy) / length;
  const ny = -(tx - sx) / length;
  const cx = (sx + tx) / 2 + nx * bend;
  const cy = (sy + ty) / 2 + ny * bend;
  const at = (t: number): Point => {
    const u = 1 - t;
    const shake = wobble * Math.sin(t * Math.PI * 2.5) * Math.sin(t * Math.PI);
    return [
      u * u * sx + 2 * u * t * cx + t * t * tx + nx * shake,
      u * u * sy + 2 * u * t * cy + t * t * ty + ny * shake,
    ];
  };
  const steps = 10;
  const shaft = Array.from({ length: steps }, (_, i) => at(i / steps)).map(
    ([x, y]) => [r(x), r(y)] as const,
  );

  const [px, py] = at(0.9);
  const dl = Math.hypot(tx - px, ty - py);
  const dx = (tx - px) / dl;
  const dy = (ty - py) / dl;
  const wing = (degrees: number, size: number): Point => {
    const a = (degrees * Math.PI) / 180;
    return [
      r(tx - size * (dx * Math.cos(a) - dy * Math.sin(a))),
      r(ty - size * (dx * Math.sin(a) + dy * Math.cos(a))),
    ];
  };
  return { shaft, tip, wings: [wing(36, 46), wing(-30, 42)] };
}
