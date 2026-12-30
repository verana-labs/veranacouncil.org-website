import Link from "next/link";
import type { WorkingGroupCard } from "@/app/lib/council-bodies";
import LocalTime from "@/app/components/LocalTime";

export default function WorkingGroupCards({
  groups,
}: {
  groups: WorkingGroupCard[];
}) {
  if (groups.length === 0) {
    return <p className="text-muted">No council bodies yet.</p>;
  }

  return (
    <ul className="bodies">
      {groups.map((wg) => (
        <li key={wg.id}>
          <Link href={`/council-bodies/${wg.slug}`} className="body-row">
            <span className="display h3 body-name">{wg.name.replace(" & ", " &\u00a0")}</span>
            <span className="body-text">
              {wg.description !== wg.name && wg.description}
            </span>
            <span className="body-meta">
              {wg.joined && <span className="badge badge-solid">Joined</span>}
              {wg.leads.length > 0 && (
                <span>Led by {wg.leads.map((l) => l.name).join(", ")}</span>
              )}
              {wg.participantCount > 0 && (
                <span>
                  {wg.participantCount} participant
                  {wg.participantCount === 1 ? "" : "s"}
                </span>
              )}
              {wg.nextMeeting && (
                <span>
                  Next meeting: <LocalTime iso={wg.nextMeeting} />
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
