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
 * 손그림 화살표를 새 시작점·끝점에 맞춘다. 몸통은 회전·확대해 곡선의 흔들림을 그대로 살리고,
 * 화살촉은 회전만 해서 크기를 유지한다.
 */
export function refitArrow(
  shaft: readonly Point[],
  tip: Point,
  wings: readonly [Point, Point],
  newStart: Point,
  newTip: Point,
): { shaft: Point[]; tip: Point; wings: [Point, Point] } {
  const start = shaft[0]!;
  const angle =
    Math.atan2(newTip[1] - newStart[1], newTip[0] - newStart[0]) -
    Math.atan2(tip[1] - start[1], tip[0] - start[0]);
  const scale =
    Math.hypot(newTip[0] - newStart[0], newTip[1] - newStart[1]) /
    Math.hypot(tip[0] - start[0], tip[1] - start[1]);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const rotate = ([x, y]: Point, origin: Point, k: number): Point => {
    const dx = (x - origin[0]) * k;
    const dy = (y - origin[1]) * k;
    return [dx * cos - dy * sin, dx * sin + dy * cos];
  };
  const moveShaft = (p: Point): Point => {
    const [x, y] = rotate(p, start, scale);
    return [newStart[0] + x, newStart[1] + y];
  };
  const moveWing = (p: Point): Point => {
    const [x, y] = rotate(p, tip, 1);
    return [newTip[0] + x, newTip[1] + y];
  };
  return {
    shaft: shaft.map(moveShaft),
    tip: newTip,
    wings: [moveWing(wings[0]), moveWing(wings[1])],
  };
}
