"use client";

import { Architects_Daughter } from "next/font/google";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import {
  CENTER,
  CIRCLE,
  DESKTOP_LAYOUT,
  MOBILE_LAYOUT,
  NODES,
  STROKE,
  type FlywheelLayout,
} from "./flywheel.config";
import { FlywheelArrows } from "./FlywheelArrows";
import { FlywheelNode } from "./FlywheelNode";
import { wobblyCircle } from "./geometry";
import styles from "./Flywheel.module.css";

// 레퍼런스의 마커 손글씨와 가장 비슷한 폰트 (SIL Open Font License).
// next/font가 빌드 시 내려받아 이 사이트에서 직접 제공한다.
const handwriting = Architects_Daughter({
  weight: "400",
  subsets: ["latin"],
  // 글자를 이 폰트 크기에 맞춰 배치하므로, 다른 폰트로 잠깐 보이는 것보다 짧게 기다리는 쪽을 택한다.
  display: "block",
  fallback: ["Marker Felt", "Segoe Print", "Bradley Hand", "cursive"],
});

function FlywheelSvg({
  layout,
  className,
  activeId,
  currentHref,
  markCurrent = false,
  onActiveChange,
}: {
  layout: FlywheelLayout;
  className: string | undefined;
  activeId: string | null;
  currentHref: string | null;
  /** 현재 페이지 메뉴를 형광펜 띠와 굵은 화살표로 표시할지 (KEVIN 제외) */
  markCurrent?: boolean;
  onActiveChange: (id: string | null) => void;
}) {
  const { x, y, width, height } = layout.viewBox;
  const { cx, cy, scale } = layout.circle;
  // 같은 화면에 플라이휠이 둘 이상 있어도 겹치지 않는 id
  const uid = `${layout.name}-${useId().replace(/:/g, "")}`;
  const gradientId = `flywheel-fill-${uid}`;
  const roughId = `flywheel-rough-${uid}`;
  const currentId = markCurrent
    ? (NODES.find((node) => node.href === currentHref)?.id ?? null)
    : null;
  const circlePath = wobblyCircle(
    cx,
    cy,
    CIRCLE.radii.map((radius) => radius * scale),
  );

  return (
    <svg
      className={[styles.wheel, className, handwriting.className].filter(Boolean).join(" ")}
      style={{ ["--aspect" as string]: width / height }}
      viewBox={`${x} ${y} ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0.2" x2="1" y2="0.8">
          <stop offset="0.3" stopColor={CIRCLE.fillFrom} />
          <stop offset="0.62" stopColor={CIRCLE.fillTo} />
        </linearGradient>
        {/* 형광펜 질감: 가장자리를 울퉁불퉁하게 밀고(displacement), 가로 결을 따라 농도를 흐트린다 */}
        <filter id={roughId} x="-15%" y="-40%" width="130%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="4" />
          <feDisplacementMap
            in="SourceGraphic"
            scale="34"
            xChannelSelector="R"
            yChannelSelector="G"
            result="rough"
          />
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves="3" seed="9" />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.8 0 0 0 -0.3" />
          <feComposite in="rough" operator="in" />
        </filter>
      </defs>

      <path
        d={circlePath}
        fill={`url(#${gradientId})`}
        stroke="currentColor"
        strokeWidth={STROKE.line}
        aria-hidden="true"
      />

      <FlywheelArrows layout={layout} activeIds={[activeId, currentId]} />

      {[CENTER, ...NODES].map((node) => (
        <FlywheelNode
          key={node.id}
          label={node}
          position={layout.nodes?.[node.id]}
          current={node.href === currentHref}
          highlightFilterId={node.id === currentId ? roughId : undefined}
          onActiveChange={onActiveChange}
        />
      ))}
    </svg>
  );
}

/** 지금 보고 있는 페이지에 해당하는 메뉴 주소 (/magazine/hello-world → /magazine) */
function currentMenuHref(pathname: string) {
  const hrefs = [CENTER, ...NODES].map((node) => node.href);
  if (pathname === "/") return "/";
  return (
    hrefs.find((href) => href !== "/" && (pathname === href || pathname.startsWith(`${href}/`))) ??
    null
  );
}

/**
 * variant="full": 홈 화면 전체를 쓰는 플라이휠 (모바일에서는 세로 배치).
 * variant="mini": 하위 페이지 좌상단의 작은 플라이휠 (항상 원래 배치).
 */
export function Flywheel({ variant = "full" }: { variant?: "full" | "mini" }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const currentHref = currentMenuHref(usePathname());

  if (variant === "mini") {
    return (
      <nav aria-label="Hi Kevin 메뉴" className={styles.miniNav}>
        <FlywheelSvg
          layout={DESKTOP_LAYOUT}
          className={styles.mini}
          activeId={activeId}
          currentHref={currentHref}
          markCurrent
          onActiveChange={setActiveId}
        />
      </nav>
    );
  }

  // 화면 폭에 따라 둘 중 하나만 보인다 (CSS). 숨겨진 쪽은 display: none이라
  // 키보드 포커스와 스크린 리더에서도 빠진다.
  return (
    <nav aria-label="Hi Kevin 메뉴" className={styles.nav}>
      <FlywheelSvg
        layout={DESKTOP_LAYOUT}
        className={styles.desktop}
        activeId={activeId}
        currentHref={currentHref}
        onActiveChange={setActiveId}
      />
      <FlywheelSvg
        layout={MOBILE_LAYOUT}
        className={styles.mobile}
        activeId={activeId}
        currentHref={currentHref}
        onActiveChange={setActiveId}
      />
    </nav>
  );
}
