import type { Metadata } from "next";
import Link from "next/link";
import { currentUser } from "@/app/lib/authz";
import { db } from "@/app/lib/db";
import ObserverApplyForm from "./ObserverApplyForm";
import { PageHero, Section } from "@/app/components/PageHero";

export const metadata: Metadata = { title: "Apply as a Public-Sector Observer" };

export default async function ApplyObserverPage() {
  // A person who already belongs to an org with a Council relationship (an
  // active membership, a pending/suspended application, or a live candidacy)
  // can't start a separate observer application.
  const user = await currentUser();
  const links = user
    ? await db.userMember.findMany({
        where: { userId: user.id },
        include: { member: { include: { membership: true, candidacies: true } } },
      })
    : [];
  const alreadyActive = links.find((l) => l.member.membership?.status === "active");
  const pendingApp = links.find(
    (l) =>
      l.member.membership &&
      ["pending", "suspended"].includes(l.member.membership.status),
  );
  const inFlight = links.find((l) =>
    l.member.candidacies.some((c) =>
      ["applied", "signed", "queued", "ballot_open"].includes(c.status),
    ),
  );
  const blocked = alreadyActive ?? pendingApp ?? inFlight ?? null;

  // Prefill from the org the user manages (re-application after an ended one).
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

  return (
    <>
      <PageHero
        back={{ href: "/join", label: "What a seat involves" }}
        title="Apply as a Public-Sector Observer"
        lead="For governments and multilateral bodies that cannot join a Swiss association. This application is non-binding, and nothing is signed. Once accepted, you are listed and your representatives can take part in the Council bodies."
        limit={{
          title: "Observers do not vote",
          text: "They can attend and speak. They hold no seat and run no validator.",
        }}
      />

      {/* Application */}
      <Section>
          {blocked ? (
            <div className="card max-w-2xl">
              <h3>
                {alreadyActive
                  ? "Your organization already holds a Council membership"
                  : pendingApp
                    ? "Your organization already has an application under review"
                    : "Your organization already has a candidacy"}
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                You belong to{" "}
                <strong className="text-ink">{blocked.member.legalName}</strong>.
                See it in your{" "}
                <Link href="/account" className="link">
                  account
                </Link>
                .
              </p>
            </div>
          ) : (
            <>
              {!user && (
                <p className="copy mb-10">
                  <strong>Sign in before you fill this in.</strong> The form cannot
                  be saved without an account.{" "}
                  <Link href="/login?callbackUrl=/apply-observer" className="link">
                    Sign in
                  </Link>
                </p>
              )}
              <ObserverApplyForm
                prefillContactName={user?.name ?? undefined}
                prefill={prefill}
                email={user?.email ?? undefined}
              />
            </>
          )}
      </Section>
    </>
  );
}
