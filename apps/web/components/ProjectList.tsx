import Image from "next/image";
import type { Project } from "@kevin-web/project-data";

const typeLabel: Record<Project["type"], string> = {
  internal: "Play",
  external: "External",
};

function Thumbnail({ project, eager }: { project: Project; eager: boolean }) {
  return (
    <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded bg-neutral-100">
      {project.thumbnail ? (
        <Image
          src={project.thumbnail}
          alt=""
          fill
          sizes="128px"
          // 화면 맨 위 항목은 바로 불러온다 (LCP 개선).
          loading={eager ? "eager" : "lazy"}
          className="object-cover"
          // SVG는 이미지 최적화를 거치지 않고 그대로 쓴다.
          unoptimized={project.thumbnail.endsWith(".svg")}
        />
      ) : (
        <span className="flex h-full items-center justify-center text-lg font-semibold text-neutral-400">
          {project.title.charAt(0)}
        </span>
      )}
    </div>
  );
}

export function ProjectList({
  projects,
  emptyMessage,
}: {
  projects: Project[];
  emptyMessage: string;
}) {
  if (projects.length === 0) {
    return <p className="text-sm text-neutral-500">{emptyMessage}</p>;
  }

  return (
    <ul className="space-y-3">
      {projects.map((project, index) => (
        <li key={project.id}>
          {/* 플레이그라운드 앱은 Next.js 페이지가 아니므로 Link 대신 a로 전체 페이지를 이동한다. */}
          <a
            href={project.url}
            // 외부 서비스는 새 탭으로 연다. 내부 프로젝트는 같은 탭에서 이동한다.
            {...(project.type === "external" ? { target: "_blank", rel: "noreferrer" } : {})}
            className="flex gap-4 rounded border border-neutral-200 p-4 hover:border-neutral-400"
          >
            <Thumbnail project={project} eager={index === 0} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-semibold">{project.title}</h2>
                <span className="text-xs text-neutral-500">
                  {typeLabel[project.type]} · {project.category} · {project.status}
                </span>
              </div>
              <p className="mt-1 text-sm text-neutral-600">{project.description}</p>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
