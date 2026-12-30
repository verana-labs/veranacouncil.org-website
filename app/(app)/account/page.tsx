import type { Metadata } from "next";
import Link from "next/link";
import { currentUser, effectiveMemberships } from "@/app/lib/authz";
import { db } from "@/app/lib/db";
import { seatText } from "@/app/lib/seats";
import { recordDate } from "@/app/lib/record-text";
import { isAgreementSigningEnabled } from "@/app/lib/settings";
import {
  loadAgreementSigning,
  loadOrgPeople,
  councilCountersignaturesFor,
  userAccessIds,
} from "@/app/lib/agreement-signing";
import MembershipCard from "@/app/components/MembershipCard";
import MembershipAgreementCard from "@/app/components/MembershipAgreementCard";
import { PageHero, Section } from "@/app/components/PageHero";

export const metadata: Metadata = { title: "Your account" };

const CANDIDACY_LABEL: Record<string, string> = {
  applied: "Submitted, awaiting vetting",
  signed: "Submitted, vetting underway",
  queued: "Queued, awaiting an admission ballot",
  ballot_open: "Admission ballot open",
  accepted: "Accepted and seated",
  refused: "Refused",
  lapsed: "Lapsed: the seat was taken",
  withdrawn: "Withdrawn",
};

// Colour the status: in-flight = amber, live ballot = indigo, success = green,
// terminal-negative = red, neutral exits = plain.
const CANDIDACY_BADGE: Record<string, string> = {
  applied: "badge-amber",
  signed: "badge-amber",
  queued: "badge-amber",
  ballot_open: "badge-accent",
  accepted: "badge-green",
  refused: "badge-red",
  lapsed: "",
  withdrawn: "",
};

const VALIDATOR_LABEL: Record<string, string> = {
  none: "Not started",
  in_progress: "In progress",
  online: "Online",
};

export default async function AccountPage() {
  const user = await currentUser();
  const links = user ? await effectiveMemberships(user.id) : [];
  const memberIds = links.map((l) => l.memberId);

  // Candidacies + seated memberships of the orgs this user belongs to.
  const candidacies = memberIds.length
    ? await db.candidacy.findMany({
        where: { memberId: { in: memberIds } },
        include: { ballot: true, member: { select: { legalName: true } } },
        orderBy: { createdAt: "desc" },
      })
    : [];
  const seats = memberIds.length
    ? await db.membership.findMany({
        where: {
          memberId: { in: memberIds },
          track: "founding_member",
          status: "active",
        },
        include: { member: { select: { legalName: true } } },
      })
    : [];

  // Voting member? (seated founding membership)
  const isVoter = seats.length > 0;
  const openBallots = isVoter
    ? await db.ballot.count({ where: { status: "open" } })
    : 0;

  // Membership Agreement (binding, post-seating) — bilateral multi-party signing.
  const seatedIds = seats.map((m) => m.memberId);
  const signingEnabled = await isAgreementSigningEnabled();
  const viewerAccessIds = user ? await userAccessIds(user.email) : new Set<string>();

  // One signing card per seated org the user belongs to.
  const agreementCards = await Promise.all(
    seats.map(async (m) => ({
      memberId: m.memberId,
      memberName: m.member.legalName,
      view: await loadAgreementSigning(m.memberId, viewerAccessIds),
      orgPeople: await loadOrgPeople(m.memberId),
      canDesignate:
        links.find((l) => l.memberId === m.memberId)?.role === "manager",
    })),
  );

  // Council countersignatures: other members' agreements with a slot for this
  // user (e.g. they're a rep of the configured council org). Exclude own seats.
  const counters = user ? await councilCountersignaturesFor(user.email) : [];
  const counterMemberIds = [
    ...new Set(counters.map((c) => c.memberId).filter((id) => !seatedIds.includes(id))),
  ];
  const counterCards = await Promise.all(
    counterMemberIds.map(async (id) => {
      const view = await loadAgreementSigning(id, viewerAccessIds);
      const name = counters.find((c) => c.memberId === id)?.memberName ?? "Member";
      return { memberId: id, memberName: name, view };
    }),
  );

  // Active manager / representative counts per org, to decide which menu actions
  // are offered (the actions re-check server-side before mutating).
  const accessCounts = memberIds.length
    ? await db.memberAccess.groupBy({
        by: ["memberId", "role"],
        where: { memberId: { in: memberIds }, status: { not: "removed" } },
        _count: { _all: true },
      })
    : [];
  const countOf = (memberId: string, role: "manager" | "representative") =>
    accessCounts.find((c) => c.memberId === memberId && c.role === role)?._count._all ?? 0;

  return (
    <>
      <PageHero
        title="Your account"
        lead={
          <>
            {user?.name || user?.email ? (
              <>
                Signed in as{" "}
                <strong className="text-ink">{user.name ?? user.email}</strong>.{" "}
              </>
            ) : null}
            Your candidacies, seat, and the organizations you act for.
          </>
        }
      />

      {isVoter && (
        <Section>
          <h2 className="display section-title">Admission ballots</h2>
          <p>
            {openBallots > 0
              ? `${openBallots} admission ballot${openBallots > 1 ? "s" : ""} open. Your organization's vote is part of the two-thirds threshold.`
              : "No admission ballots are open right now."}
          </p>
          <p className="mt-4">
            <Link href="/account/ballots" className="link link-block">
              Open the ballot list
            </Link>
          </p>
        </Section>
      )}

      {links.length === 0 ? (
        <Section>
          <h2 className="display section-title">No candidacy yet</h2>
          <p className="copy">
            You&rsquo;re not part of any organization yet. Ask your
            organization&rsquo;s admin to add your email, or{" "}
            <Link href="/join" className="link">
              see what a seat involves and apply
            </Link>
            .
          </p>
        </Section>
      ) : (
        <>
          {seats.map((m) => (
            <Section key={m.id}>
              <h2 className="display section-title">
                Your Council seat, {m.member.legalName}
              </h2>
              <dl className="status mt-0">
                <div>
                  <dt>Seat</dt>
                  <dd>
                    {m.sector && m.region ? seatText(m.sector, m.region) : "Not set"}
                  </dd>
                </div>
                <div>
                  <dt>Seated</dt>
                  <dd>{m.seatedAt ? recordDate(m.seatedAt) : "Not set"}</dd>
                </div>
                <div>
                  <dt>Testnet validator</dt>
                  <dd>{VALIDATOR_LABEL[m.testnetValidator ?? "none"]}</dd>
                  <dd className="text-muted">
                    Expected during the formation period, the readiness step for the
                    genesis validator set.
                  </dd>
                </div>
                <div>
                  <dt>Validator term</dt>
                  <dd>
                    {m.termStart
                      ? `${recordDate(m.termStart)} to ${m.termEnd ? recordDate(m.termEnd) : "an open date"}`
                      : "Activates at mainnet"}
                  </dd>
                </div>
              </dl>
            </Section>
          ))}

          {/* Membership Agreement (binding) — bilateral, multi-party signing.
              A manager designates the org's signers; each designated person and
              each council signatory signs their own slot. */}
          {agreementCards.length > 0 && (
            <Section>
              <h2 className="display section-title">The binding agreement</h2>
                <div className="grid gap-6">
                  {agreementCards.map((a) => (
                    <MembershipAgreementCard
                      key={a.memberId}
                      memberId={a.memberId}
                      memberName={a.memberName}
                      signingEnabled={signingEnabled}
                      agreementVersion={a.view.version}
                      signatories={a.view.signatories}
                      total={a.view.total}
                      signed={a.view.signed}
                      fullyExecuted={a.view.fullyExecuted}
                      canDesignate={a.canDesignate}
                      orgPeople={a.orgPeople}
                    />
                  ))}
                </div>
            </Section>
          )}

          {/* Council countersignatures — other members' agreements awaiting this
              user's council-side signature. */}
          {counterCards.length > 0 && (
            <Section>
              <h2 className="display section-title">Agreements awaiting your signature</h2>
                <div className="grid gap-6">
                  {counterCards.map((a) => (
                    <MembershipAgreementCard
                      key={a.memberId}
                      memberId={a.memberId}
                      memberName={a.memberName}
                      signingEnabled={signingEnabled}
                      agreementVersion={a.view.version}
                      signatories={a.view.signatories}
                      total={a.view.total}
                      signed={a.view.signed}
                      fullyExecuted={a.view.fullyExecuted}
                      canDesignate={false}
                      orgPeople={[]}
                    />
                  ))}
                </div>
            </Section>
          )}

          {/* Candidacies */}
          {candidacies.length > 0 && (
            <Section>
              <h2 className="display section-title">Your candidacies</h2>
              <ul>
                {candidacies.map((c) => (
                  <li key={c.id} className="record-row">
                    <h3 className="font-medium">{c.member.legalName}</h3>
                    <div>
                      <p>{seatText(c.sector, c.region)}</p>
                      {(c.status === "lapsed" || c.status === "refused") && (
                        <p className="mt-2">
                          <Link href="/apply" className="link link-block">
                            Apply again
                          </Link>
                        </p>
                      )}
                    </div>
                    <div>
                      <span className={`badge ${CANDIDACY_BADGE[c.status] ?? ""}`}>
                        {CANDIDACY_LABEL[c.status] ?? c.status}
                      </span>
                      {c.status === "ballot_open" && c.ballot && (
                        <p className="mt-1 text-muted">
                          Closes on {recordDate(c.ballot.closesAt)}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Organizations */}
          <Section>
            <h2 className="display section-title">Organizations you belong to</h2>
            <div>
                {links.map((l) => (
                  <MembershipCard
                    key={l.id}
                    name={l.member.legalName}
                    track={l.member.membership?.track}
                    status={l.member.membership?.status}
                    role={l.role}
                    country={l.member.jurisdiction}
                    entityType={l.member.entityType}
                    address={l.member.registeredAddress}
                    website={l.member.website}
                    logoUrl={
                      l.member.logoUri
                        ? `/logo/${l.memberId}?v=${l.member.updatedAt.getTime()}`
                        : null
                    }
                    logoConsent={l.member.logoDisplayConsent}
                    menu={(() => {
                      const isManager = l.role === "manager";
                      const mgr = countOf(l.memberId, "manager");
                      const rep = countOf(l.memberId, "representative");
                      return {
                        memberId: l.memberId,
                        canEditAddress: isManager,
                        canEditWebsite: isManager,
                        canEditLogo: isManager,
                        manageHref: isManager ? `/account/org/${l.memberId}/access` : null,
                        // Managers may leave only if another manager remains;
                        // representatives may always leave.
                        canLeave: isManager ? mgr > 1 : true,
                        // Only the sole manager with no representatives can cancel.
                        canCancel: isManager && mgr === 1 && rep === 0,
                      };
                    })()}
                  />
                ))}
            </div>
          </Section>
        </>
      )}
    </>
  );
}
