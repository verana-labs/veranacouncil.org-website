import type { Metadata } from "next";
import Link from "next/link";
import { currentUser } from "@/app/lib/authz";
import { db } from "@/app/lib/db";
import { SECTORS, REGIONS, SECTOR_LABELS, REGION_LABELS, loadSeatSummary } from "@/app/lib/seats";
import ApplyForm from "./ApplyForm";
import { PageHero, Section } from "@/app/components/PageHero";

export const metadata: Metadata = { title: "Apply for a Founding Council Seat" };

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ sector?: string }>;
}) {
  const { sector } = await searchParams;
  const summary = await loadSeatSummary();
  const full = summary.remaining <= 0;

  const prefillSector =
    sector && (SECTORS as string[]).includes(sector) ? sector : undefined;

  // A person who already belongs to a seated member — or to an org with a
  // candidacy in flight (any role) — can't start a separate candidacy.
  const user = await currentUser();
  const links = user
    ? await db.userMember.findMany({
        where: { userId: user.id },
        include: { member: { include: { membership: true, candidacies: true } } },
      })
    : [];
  const alreadyMember = links.find((l) => l.member.membership?.status === "active");
  const inFlight = links.find((l) =>
    l.member.candidacies.some((c) =>
      ["applied", "signed", "queued", "ballot_open"].includes(c.status),
    ),
  );
  const blocked = alreadyMember ?? inFlight ?? null;

  // Re-application (e.g. after a refusal): prefill the org the user manages.
  const link = links.find((l) => l.role === "manager") ?? null;
  const prefill = link
    ? {
        legalName: link.member.legalName,
        entityType: link.member.entityType,
        jurisdiction: link.member.jurisdiction,
        registeredAddress: link.member.registeredAddress,
        website: link.member.website,
      }
    : null;

  const sectorOptions = SECTORS.map((s) => ({ value: s, label: SECTOR_LABELS[s] }));
  const regionOptions = REGIONS.map((r) => ({ value: r, label: REGION_LABELS[r] }));

  return (
    <>
      <PageHero
        back={{ href: "/join", label: "What a seat involves" }}
        title="Apply for a seat"
        lead="You must be authorized to represent your organization."
        limit={{
          title: "It does not commit you",
          text: "This is a non-binding expression of interest. Nothing is signed. If you are accepted, the binding Council Membership Agreement comes later, with time for your legal team to review it.",
        }}
      />

      <Section>
          {blocked ? (
            <div className="card max-w-2xl">
              <h3>
                {alreadyMember
                  ? "Your organization already holds a seat"
                  : "Your organization already has a candidacy"}
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                You belong to{" "}
                <strong className="text-ink">{blocked.member.legalName}</strong>
                {alreadyMember
                  ? ", a seated Council member. An organization holds a single seat."
                  : ", whose candidacy is under review. Each organization can have one candidacy at a time."}{" "}
                See it in your{" "}
                <Link href="/account" className="link">
                  account
                </Link>
                .
              </p>
            </div>
          ) : full ? (
            <div className="card max-w-2xl">
              <h3>All {summary.cap} seats are filled</h3>
              <p className="text-sm text-muted leading-relaxed">
                You can still register interest as a successor candidate through the{" "}
                <Link href="/contact" className="link">
                  contact form
                </Link>{" "}
                (inquiry type <em>Council membership</em>); a seat may reopen on
                term non-renewal or departure.
              </p>
            </div>
          ) : (
            <ApplyForm
              sectors={sectorOptions}
              regions={regionOptions}
              prefillSector={prefillSector}
              prefillContactName={user?.name ?? undefined}
              prefill={prefill}
              email={user?.email ?? undefined}
            />
          )}
      </Section>
    </>
  );
}
