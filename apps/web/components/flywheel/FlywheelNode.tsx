import Link from "next/link";
import { CIRCLE, GLYPHS, STROKE, type FlywheelLabel, type Letter } from "./flywheel.config";
import styles from "./Flywheel.module.css";

const GLYPH_SIZE = 100;
const r = (n: number) => Math.round(n * 1000) / 1000;

/** 폰트 글자를 레퍼런스에서 잰 글자 상자에 맞추는 transform과 선 굵기를 계산한다. */
function fitLetter([char, left, top, right, bottom]: Letter) {
  const glyph = GLYPHS[char];
  if (!glyph) throw new Error(`GLYPHS에 "${char}" 글자 크기가 없습니다.`);
  const [inkLeft, inkRight, ascent, descent] = glyph;
  // 외곽선이 글자 바깥으로 STROKE.text/2씩 두꺼워지므로 그만큼 안쪽에 맞춘다.
  const inset = STROKE.text / 2;
  const sx = (right - left - STROKE.text) / (inkRight + inkLeft);
  const sy = (bottom - top - STROKE.text) / (ascent + descent);
  const ox = left + inset + inkLeft * sx;
  const oy = top + inset + ascent * sy;
  return {
    transform: `translate(${r(ox)} ${r(oy)}) scale(${r(sx)} ${r(sy)})`,
    strokeWidth: r(STROKE.text / Math.sqrt(sx * sy)),
  };
}

function bounds(letters: readonly Letter[]) {
  const left = Math.min(...letters.map((l) => l[1]));
  const top = Math.min(...letters.map((l) => l[2]));
  const right = Math.max(...letters.map((l) => l[3]));
  const bottom = Math.max(...letters.map((l) => l[4]));
  return { left, top, width: right - left, height: bottom - top };
}

/** 형광펜 한 번 그은 자국: 끝이 둥글고 살짝 비뚤어진 띠 */
function strokePath(l: number, r2: number, t: number, b: number) {
  const m = (t + b) / 2;
  return [
    `M ${l + 8} ${t + 3}`,
    `Q ${(l + r2) / 2} ${t - 4} ${r2 - 6} ${t}`,
    `Q ${r2 + 8} ${m} ${r2 - 3} ${b + 2}`,
    `Q ${(l + r2) / 2} ${b + 6} ${l + 4} ${b - 1}`,
    `Q ${l - 7} ${m} ${l + 8} ${t + 3}`,
    "Z",
  ].join(" ");
}

/**
 * 글자 뒤에 깔리는 형광펜. 두 번 겹쳐 그은 자국이라 겹친 곳이 더 진하고,
 * 가장자리 번짐과 결은 Flywheel.tsx의 SVG 필터(filterId)가 만든다.
 */
function Highlighter({ box, filterId }: { box: ReturnType<typeof bounds>; filterId: string }) {
  const left = box.left;
  const right = box.left + box.width;
  const top = box.top;
  const bottom = box.top + box.height;
  return (
    <g filter={`url(#${filterId})`} fill={CIRCLE.fillFrom}>
      <path d={strokePath(left - 24, right + 10, top - 14, bottom - 4)} opacity={0.95} />
      <path
        d={strokePath(left - 4, right + 26, top + box.height * 0.35, bottom + 14)}
        opacity={0.9}
      />
    </g>
  );
}

export function FlywheelNode({
  label,
  href,
  position,
  current = false,
  highlightFilterId,
  onActiveChange,
}: {
  label: FlywheelLabel;
  href: string;
  /** 배치별 위치 변경 (없으면 label의 x, y) */
  position?: { x: number; y: number; scale?: number };
  /** 지금 보고 있는 페이지의 메뉴인지 */
  current?: boolean;
  /** 있으면 현재 페이지 표시용 형광펜을 이 SVG 필터로 그린다 */
  highlightFilterId?: string;
  onActiveChange: (id: string | null) => void;
}) {
  const x = position?.x ?? label.x;
  const y = position?.y ?? label.y;
  const scale = position?.scale ?? 1;
  const box = bounds(label.letters);
  const activate = () => onActiveChange(label.id);
  const deactivate = () => onActiveChange(null);

  return (
    <g transform={`translate(${x} ${y}) rotate(${label.rotate}) scale(${scale})`}>
      <Link
        href={href}
        aria-label={label.ariaLabel}
        aria-current={current ? "page" : undefined}
        className={styles.node}
        onMouseEnter={activate}
        onMouseLeave={deactivate}
        onFocus={activate}
        onBlur={deactivate}
      >
        {/* 터치하기 쉽도록 글자보다 넉넉한 클릭 영역 */}
        <rect
          x={box.left - 24}
          y={box.top - 34}
          width={box.width + 48}
          height={box.height + 68}
          fill="transparent"
        />
        <rect
          className={styles.focusRing}
          x={box.left - 26}
          y={box.top - 20}
          width={box.width + 52}
          height={box.height + 40}
          rx={18}
        />
        <g className={styles.label} aria-hidden="true">
          {highlightFilterId && <Highlighter box={box} filterId={highlightFilterId} />}
          {label.letters.map((letter, i) => {
            const fit = fitLetter(letter);
            return (
              <text
                key={i}
                transform={fit.transform}
                fontSize={GLYPH_SIZE}
                fill="currentColor"
                stroke="currentColor"
                strokeWidth={fit.strokeWidth}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {letter[0]}
              </text>
            );
          })}
        </g>
      </Link>
    </g>
  );
}
