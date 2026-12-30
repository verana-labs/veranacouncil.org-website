import type { Limit } from "@/app/components/Limit";
import { Scene } from "@/app/components/Scene";
import type { SceneName } from "@/app/lib/scenes";

export function PublicTop({
  title,
  lead,
  limit,
  plate,
  children,
}: {
  title: string;
  lead: React.ReactNode;
  limit?: Limit;
  plate?: { name: SceneName; alt: string };
  children?: React.ReactNode;
}) {
  return (
    <section className="page-top">
      <div className={plate ? "wrap top" : "wrap"}>
        <div className={plate ? "top-text" : "top-text centred"}>
          <h1 className="display h1">{title}</h1>
          <p className="lead">{lead}</p>
          {children && <div className="actions top-actions">{children}</div>}
          {limit && (
            <div className="top-status">
              <p className="top-status-title">{limit.title}</p>
              <div className="text-muted">{limit.text}</div>
            </div>
          )}
        </div>
        {plate && (
          <div className="panel top-image">
            <Scene
              name={plate.name}
              alt={plate.alt}
              sizes="(max-width: 60rem) 100vw, 44rem"
              priority
            />
          </div>
        )}
      </div>
    </section>
  );
}
