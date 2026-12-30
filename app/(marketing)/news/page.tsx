import type { Metadata } from "next";
import { db } from "@/app/lib/db";
import { recordText, recordDate } from "@/app/lib/record-text";
import { PublicTop } from "@/app/components/PublicTop";

export const metadata: Metadata = {
  title: "Public record",
  description:
    "The public record of the Verana Council: ballots, seatings, Observers, suspensions and departures.",
};

export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<string, string> = {
  candidacy_opened: "Candidacy",
  ballot_opened: "Ballot",
  ballot_result: "Ballot result",
  member_seated: "Seated",
  observer_accepted: "Observer",
  seed_designation: "Steward designation",
  member_departed: "Departed",
  member_suspended: "Suspended",
  member_reinstated: "Reinstated",
  minutes_published: "Minutes",
  framework: "Framework",
  milestone: "Milestone",
};

export default async function NewsPage() {
  const entries = await db.recordEntry.findMany({
    orderBy: { publishedAt: "desc" },
    take: 200,
  });

  return (
    <>
      <PublicTop
        plate={{
          name: "record",
          alt: "A sheet of paper on the desk in front of the purple seat.",
        }}
        title="The public record"
        lead="Ballots and results, new members and Observers, suspensions and departures. Each entry is created when the act happens."
        limit={{
          title: "What is not here",
          text: "The names of applicants who are not seated, and how each member voted.",
        }}
      />

      <section className="band band-last">
        <div className="wrap">
          {entries.length === 0 ? (
            <p className="copy text-muted">The record opens with the first seating.</p>
          ) : (
            <ol className="record">
              {entries.map((e) => {
                const date = e.publishedAt.toISOString().slice(0, 10);
                const { title, detail } = recordText(e.title);
                return (
                  <li key={e.id} className="record-row">
                    <p className="text-muted">
                      <time dateTime={date}>{recordDate(e.publishedAt)}</time>
                      <br />
                      {TYPE_LABEL[e.type] ?? e.type}
                    </p>
                    <div>
                      <p className="display h3">
                        {e.url ? (
                          <a href={e.url} target="_blank" rel="noopener" className="record-link">
                            {title}
                          </a>
                        ) : (
                          title
                        )}
                      </p>
                      {detail && <p className="record-text">{detail}</p>}
                      {e.body && (
                        <p className="record-text whitespace-pre-line text-muted">{e.body}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>
    </>
  );
}
