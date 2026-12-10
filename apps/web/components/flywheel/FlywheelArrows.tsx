import { ARROWS, STROKE, type FlywheelLayout } from "./flywheel.config";
import { arrowHeadPath, refitArrow, smoothPath } from "./geometry";
import styles from "./Flywheel.module.css";

function arrowPaths(layout: FlywheelLayout) {
  return ARROWS.map((arrow) => {
    const key = `${arrow.from}-${arrow.to}`;
    const override = layout.arrows?.[key];
    const { shaft, tip, wings } = override
      ? refitArrow(arrow.shaft, arrow.tip, arrow.wings, override.start, override.tip)
      : arrow;
    return {
      key,
      from: arrow.from,
      to: arrow.to,
      shaft: smoothPath([...shaft, tip]),
      head: arrowHeadPath(tip, wings[0], wings[1]),
    };
  });
}

/** 메뉴 사이를 잇는 손그림 화살표. activeIds 중 하나와 연결된 화살표는 굵게 강조한다. */
export function FlywheelArrows({
  layout,
  activeIds,
}: {
  layout: FlywheelLayout;
  /** 마우스를 올린 메뉴, 현재 페이지 메뉴 (없으면 null) */
  activeIds: readonly (string | null)[];
}) {
  return (
    <g aria-hidden="true">
      {arrowPaths(layout).map((arrow) => {
        const active = activeIds.some(
          (id) => id !== null && (arrow.from === id || arrow.to === id),
        );
        return (
          <g
            key={arrow.key}
            className={styles.arrow}
            style={{ strokeWidth: active ? STROKE.lineActive : STROKE.line }}
          >
            <path d={arrow.shaft} />
            <path d={arrow.head} />
          </g>
        );
      })}
    </g>
  );
}
