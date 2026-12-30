import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/app/lib/authz";
import { db } from "@/app/lib/db";
import { acceptThreshold } from "@/app/lib/ballots";
import { recordDate } from "@/app/lib/record-text";
import { COUNCIL_SEAT_CAP, seatText } from "@/app/lib/seats";
import { votableMemberIds } from "@/app/lib/voting";
import VoteButtons from "./VoteButtons";
import { PageHero, Section } from "@/app/components/PageHero";
import { SeatRing } from "@/app/components/SeatRing";

export const metadata: Metadata = { title: "Admission ballots" };

export default async function BallotsPage() {
  const user = await currentUser();
  if (!user?.id || !user.email) redirect("/login?callbackUrl=/account/ballots");

  const voterIds = await votableMemberIds(user.id, user.email);

  const ballots = await db.ballot.findMany({
    orderBy: [{ status: "asc" }, { opensAt: "desc" }],
    take: 50,
    include: {
      votes: true,
      candidacy: { include: { member: { select: { legalName: true, id: true } } } },
    },
  });

  return (
    <>
      <PageHero
        back={{ href: "/account", label: "Your account" }}
        title="Admission ballots"
        lead="One ballot per candidate, to accept or refuse. Two-thirds of seated members must accept. From mainnet launch, Council votes move to the network itself."
      />

      <Section>
          {ballots.length === 0 && (
            <p className="text-muted">No admission ballots yet.</p>
          )}
          {ballots.map((b) => {
            const accepts = b.votes.filter((v) => v.choice === "accept").length;
            const refuses = b.votes.filter((v) => v.choice === "refuse").length;
            const threshold = acceptThreshold(b.electorate);
            const open = b.status === "open";
            const myPending = voterIds.filter(
              (id) =>
                id !== b.candidacy.member.id &&
                !b.votes.some((v) => v.memberId === id),
            );
            return (
              <div key={b.id} className="record-row">
                <div>
                  <span className={`badge ${open ? "badge-accent" : ""}`}>
                    {open ? "Open" : `Closed: ${b.outcome}`}
                  </span>
                  <p className="mt-1 text-muted">
                    {open
                      ? `Closes on ${recordDate(b.closesAt)}`
                      : b.closedAt && recordDate(b.closedAt)}
                  </p>
                  <SeatRing
                    cap={COUNCIL_SEAT_CAP}
                    seated={b.electorate}
                    votes={accepts}
                    className="seat-ring-small"
                  />
                </div>
                <div>
                  <h2 className="display h3">{b.candidacy.member.legalName}</h2>
                  <p className="mt-1">{seatText(b.candidacy.sector, b.candidacy.region)}</p>
                  <p className="mt-1 text-muted">
                    {accepts} accept, {refuses} refuse. {threshold} of {b.electorate} needed
                    to accept.
                  </p>
                  {open && myPending.length > 0 && (
                    <VoteButtons ballotId={b.id} memberIds={myPending} />
                  )}
                  {open && voterIds.length > 0 && myPending.length === 0 && (
                    <p className="mt-2 text-muted">
                      Your organization&rsquo;s vote has been cast. Votes are final.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
          {voterIds.length === 0 && ballots.length > 0 && (
            <p className="mt-6 text-muted">
              Ballots are decided by the voting representatives of seated
              members; this view is read-only for you.
            </p>
          )}
      </Section>
    </>
  );
}
