import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { currentUser, isAdmin } from "@/app/lib/authz";
import {
  canAccessWg,
  getWgBySlug,
  lockReason,
  upcomingOccurrences,
  userActiveClasses,
  wgLeads,
  wgParticipants,
  type WgClass,
} from "@/app/lib/council-bodies";
import { describeRrule } from "@/app/lib/recurrence";
import { minutesUrl } from "@/app/lib/minutes";
import { calendarConfigured } from "@/app/lib/google-calendar";
import PersonAvatars from "@/app/components/PersonAvatars";
import JoinControls from "./JoinControls";
import LeadConsole from "./LeadConsole";
import RecordButton from "./RecordButton";
import { PageHero } from "@/app/components/PageHero";

// Per-request: membership, participation and lead views differ by visitor.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const wg = await getWgBySlug((await params).slug);
  return { title: wg ? `${wg.name} · Council Bodies` : "Council body" };
}

function fmtOccurrence(d: Date, tz: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZone: tz,
  }).format(d);
}

export default async function WorkingGroupPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const wg = await getWgBySlug(slug);
  if (!wg || wg.state !== "enabled") notFound();

  const user = await currentUser();
  const classes = user?.id
    ? await userActiveClasses(user.id)
    : new Set<WgClass>();
  const accessible = !!user?.id && canAccessWg(wg.requiredClass, classes);
  const joined =
    !!user?.id && wg.participants.some((p) => p.userId === user.id);
  const lead =
    !!user?.id &&
    (wg.leads.some((l) => l.userId === user.id) ||
      (user.email ? await isAdmin(user.email) : false));

  const leads = wgLeads(wg);
  const participants = wgParticipants(wg);
  const occurrences = wg.schedule ? upcomingOccurrences(wg.schedule, 6) : [];
  const published = wg.sessions.filter((s) => s.status === "published");
  const drafts = joined || lead ? wg.sessions.filter((s) => s.status === "draft") : [];

  return (
    <>
      <PageHero
        back={{ href: "/council-bodies", label: "Governance" }}
        title={wg.name}
        lead={wg.description !== wg.name && wg.description}
      />

      <section className="wrap console-band split">
        <div>
          <h2 className="display section-title">Meetings</h2>
          {wg.schedule ? (
            <>
              {(joined || lead) && wg.schedule.meetLink && (
                <p className="mb-6">
                  <a href={wg.schedule.meetLink} target="_blank" rel="noopener" className="btn btn-primary">
                    Join the meeting (Google Meet)
                  </a>
                </p>
              )}
              <ul className="lines">
                {occurrences.map((o) => (
                  <li
                    key={o.start.toISOString()}
                    className="flex flex-wrap items-center justify-between gap-3"
                  >
                    <span className={o.cancelled ? "line-through text-muted" : ""}>
                      {fmtOccurrence(o.start, wg.schedule!.timezone)}
                      {o.cancelled && (
                        <span className="no-underline">, cancelled{o.note ? ` (${o.note})` : ""}</span>
                      )}
                    </span>
                    {(joined || lead) && !o.cancelled && o.start < new Date(Date.now() + 86_400_000) && (
                      <RecordButton wgId={wg.id} startIso={o.start.toISOString()} />
                    )}
                  </li>
                ))}
                {occurrences.length === 0 && (
                  <li className="text-muted">No upcoming meetings.</li>
                )}
              </ul>
            </>
          ) : (
            <p className="text-muted">
              No meeting schedule yet{lead ? ". Set one below." : "."}
            </p>
          )}

          <div className="mt-8">
            <JoinControls
              wgId={wg.id}
              signedIn={!!user}
              accessible={accessible}
              joined={joined}
              lockReason={lockReason(wg.requiredClass)}
              hasSchedule={!!wg.schedule}
            />
          </div>
        </div>

        <dl className="body-facts">
          <div>
            <dt>Open to</dt>
            <dd>Council Members and Observers</dd>
          </div>
          {wg.schedule && (
            <div>
              <dt>Schedule</dt>
              <dd>
                {describeRrule(wg.schedule.rrule, wg.schedule.startsAt, wg.schedule.timezone)}
                {", "}
                {wg.schedule.durationMin}&nbsp;min
              </dd>
            </div>
          )}
          {leads.length > 0 && (
            <div>
              <dt>Led by</dt>
              <dd>
                {leads.map((l) => l.name).join(", ")}
              </dd>
            </div>
          )}
          {participants.length > 0 && (
            <div>
              <dt>Participants</dt>
              <dd className="flex items-center gap-3">
                {participants.length}
                <PersonAvatars people={participants} size={28} />
              </dd>
            </div>
          )}
          {wg.link && (
            <div>
              <dt>Shared documents</dt>
              <dd>
                <a href={wg.link} target="_blank" rel="noopener" className="link link-block">
                  Group space
                </a>
              </dd>
            </div>
          )}
        </dl>
      </section>

      {/* Sessions & minutes */}
      <section className="wrap console-band">
        <div>
          <h2 className="display section-title">Past sessions and minutes</h2>
          {published.length === 0 && drafts.length === 0 ? (
            <p className="text-muted">No recorded sessions yet.</p>
          ) : (
            <div>
              {drafts.map((s) => (
                <div key={s.id} className="wg-tile flex items-center justify-between gap-3">
                  <span>
                    {fmtOccurrence(s.occurredAt, wg.schedule?.timezone ?? "UTC")}
                    <span className="badge badge-amber ml-3">Draft</span>
                  </span>
                  <a href={`/council-bodies/${wg.slug}/sessions/${s.id}`} className="btn text-sm">
                    Open
                  </a>
                </div>
              ))}
              {published.map((s) => {
                const gh = s.notesPath && s.notesCommitSha
                  ? minutesUrl(s.notesPath, s.notesCommitSha)
                  : null;
                return (
                  <details key={s.id} className="wg-tile">
                    <summary className="cursor-pointer flex flex-wrap items-center justify-between gap-3">
                      <span className="font-medium">
                        {fmtOccurrence(s.occurredAt, wg.schedule?.timezone ?? "UTC")}
                      </span>
                      <span className="text-sm text-muted">
                        {s.attendees.length} attendee{s.attendees.length === 1 ? "" : "s"}
                        {", recorded by "}
                        {s.recordedBy.displayName ?? s.recordedBy.name ?? "unknown"}
                      </span>
                    </summary>
                    <div className="mt-4 text-sm">
                      <p className="text-muted">
                        Attendees: {s.attendees.map((a) => a.name).join(", ") || "none recorded"}
                      </p>
                      <pre className="whitespace-pre-wrap font-sans mt-3 leading-relaxed">
                        {s.notesMd}
                      </pre>
                      {gh && (
                        <p className="mt-3">
                          <a href={gh} target="_blank" rel="noopener" className="link link-block">
                            Published record on GitHub ↗
                          </a>
                        </p>
                      )}
                      {(joined || lead) && (
                        <p className="mt-2">
                          <a
                            href={`/council-bodies/${wg.slug}/sessions/${s.id}`}
                            className="link link-block"
                          >
                            Edit &amp; republish
                          </a>
                        </p>
                      )}
                    </div>
                  </details>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Lead console */}
      {lead && (
        <section className="wrap console-band">
          <div>
            <h2 className="display section-title">Lead console</h2>
            <LeadConsole
              wgId={wg.id}
              calendarReady={calendarConfigured()}
              schedule={
                wg.schedule
                  ? {
                      startsAt: wg.schedule.startsAt.toISOString(),
                      timezone: wg.schedule.timezone,
                      durationMin: wg.schedule.durationMin,
                      rrule: wg.schedule.rrule,
                      syncedAt: wg.schedule.syncedAt?.toISOString() ?? null,
                      syncError: wg.schedule.syncError,
                      meetLink: wg.schedule.meetLink,
                    }
                  : null
              }
              occurrences={occurrences.map((o) => ({
                startIso: o.start.toISOString(),
                label: fmtOccurrence(o.start, wg.schedule?.timezone ?? "UTC"),
                cancelled: o.cancelled,
              }))}
              leads={leads}
              participants={participants}
              invites={wg.invites.map((i) => ({
                id: i.id,
                email: i.email,
                role: i.role,
              }))}
            />
          </div>
        </section>
      )}
    </>
  );
}
