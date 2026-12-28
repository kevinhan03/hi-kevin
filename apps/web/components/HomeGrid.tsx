"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AboutContent } from "@/components/AboutContent";
import { FilterFlywheel } from "@/components/flywheel/Flywheel";
import { isHomeFilter, type HomeFilter, type HomeItem } from "@/lib/home-items";
import styles from "./HomeGrid.module.css";

function Card({ item, eager }: { item: HomeItem; eager: boolean }) {
  const content = (
    <>
      <div className="relative aspect-[12/5] bg-neutral-100">
        {item.thumbnail ? (
          <Image
            src={item.thumbnail}
            alt=""
            fill
            sizes="33vw"
            loading={eager ? "eager" : "lazy"}
            className="object-cover"
            // SVG는 이미지 최적화를 거치지 않고 그대로 쓴다.
            unoptimized={item.thumbnail.endsWith(".svg")}
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-full items-center justify-center text-6xl font-semibold text-neutral-400"
          >
            {item.title.charAt(0)}
          </span>
        )}
      </div>
      {/* 화면에는 썸네일만 보이고, 제목은 스크린 리더용으로 남긴다. */}
      <h2 className="sr-only">{item.title}</h2>
    </>
  );

  if (item.link === "page") {
    return (
      <Link href={item.href} className={styles.card}>
        {content}
      </Link>
    );
  }
  // 플레이그라운드 앱과 외부 서비스는 Next.js 페이지가 아니므로 Link 대신 a를 쓴다.
  return (
    <a
      href={item.href}
      {...(item.link === "external" ? { target: "_blank", rel: "noreferrer" } : {})}
      className={styles.card}
    >
      {content}
    </a>
  );
}

/** 플라이휠과 카드 그리드. filter가 null이면 전체 보기, about이면 카드 대신 소개 글. */
export function HomeView({ items, filter }: { items: HomeItem[]; filter: HomeFilter | null }) {
  const visible = filter ? items.filter((item) => item.filters.includes(filter)) : items;

  return (
    <>
      <FilterFlywheel selected={filter} />
      {filter === "about" ? (
        <section className="mx-auto mt-12 max-w-3xl">
          <AboutContent headingLevel="h2" />
        </section>
      ) : visible.length === 0 ? (
        <p className="mt-16 text-center text-neutral-500">아직 없어요.</p>
      ) : (
        <ul className="mt-12 grid grid-cols-3 gap-x-6 gap-y-9">
          {visible.map((item, index) => (
            <li key={item.id}>
              <Card item={item} eager={index < 3} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** 주소의 ?filter= 값에 맞춰 보여준다. 모르는 값이면 전체 보기. */
export function HomeGrid({ items }: { items: HomeItem[] }) {
  const value = useSearchParams().get("filter");
  return <HomeView items={items} filter={isHomeFilter(value) ? value : null} />;
}
