import type { Metadata } from "next";
import Link from "next/link";
import { visitorIsMember } from "@/app/lib/authz";
import { db } from "@/app/lib/db";
import { loadSeatSummary } from "@/app/lib/seats";
import SeatBoard from "@/app/components/SeatBoard";

export const metadata: Metadata = {
  title: "Members and seats",
  description:
    "The register of Verana Council seats: who holds one and how many are open.",
};

export const dynamic = "force-dynamic";

function websiteLabel(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export default async function MembersPage() {
  const [summary, observers, isMember] = await Promise.all([
    loadSeatSummary(),
    db.member.findMany({
      where: { membership: { status: "active", listed: true, track: "observer" } },
      orderBy: { createdAt: "asc" },
    }),
    visitorIsMember(),
  ]);

  return (
    <>
      <section className="wrap page-top">
        <SeatBoard list>
          <h1 className="display h1">Members and seats</h1>
          <p className="lead">
            The Council has at most {summary.cap} seats.{" "}
            {summary.seated === 1 ? "One is" : `${summary.seated} are`} taken and{" "}
            {summary.remaining === 1 ? "one is" : `${summary.remaining} are`} open. None is
            reserved by sector or region.
          </p>
          {summary.remaining > 0 && (
            <div className="actions top-actions">
              {!isMember && (
                <Link href="/apply" className="btn btn-primary">
                  Apply for a seat
                </Link>
              )}
              <Link href="/join" className="link">
                What a seat involves
              </Link>
            </div>
          )}
        </SeatBoard>
        <p className="codes-note">
          {summary.pending > 0 &&
            `${summary.pending} ${summary.pending === 1 ? "application is" : "applications are"} under review. `}
          Applicants appear on this register only once they are seated.
        </p>
      </section>

      <section className="wrap band band-last">
        <div className="aside-left">
          <h2 className="display h2">Observers</h2>
          <div className="stack copy">
            <p>
              Governments and multilateral bodies that cannot join a Swiss association can take
              part as Observers. They can attend and speak. They do not vote or run a validator.
            </p>
            {observers.length > 0 ? (
              <ul className="lines">
                {observers.map((m) => (
                  <li key={m.id} className="flex items-center gap-5">
                    {m.logoUri && m.logoDisplayConsent && (
                      <span className="holder-logo">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/logo/${m.id}?v=${m.updatedAt.getTime()}`} alt="" />
                      </span>
                    )}
                    <span>
                      <span className="display block text-2xl">{m.legalName}</span>
                      {m.website && (
                        <a href={m.website} target="_blank" rel="noopener noreferrer" className="link break-all">
                          {websiteLabel(m.website)}
                        </a>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="copy text-muted">There are no Observers yet.</p>
            )}
            <p>
              <Link href="/apply-observer" className="link link-block">
                Apply as an Observer
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
