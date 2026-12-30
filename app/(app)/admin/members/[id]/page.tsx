import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/app/lib/db";
import { currentUser, isAdmin } from "@/app/lib/authz";
import { PageHero, Section } from "@/app/components/PageHero";
import { recordDate } from "@/app/lib/record-text";
import MembershipAdminCard from "./MembershipAdminCard";

export const metadata: Metadata = { title: "Member · Admin" };

export default async function AdminMemberDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await currentUser();
  if (!user || !(await isAdmin(user.email))) notFound();

  const { id } = await params;
  const member = await db.member.findUnique({
    where: { id },
    include: {
      membership: true,
      access: { where: { status: { not: "removed" } }, orderBy: { addedAt: "asc" } },
      agreementSignatories: {
        include: { signer: { select: { email: true, role: true, memberId: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!member) notFound();
  const ms = member.membership;

  return (
    <>
      <PageHero back={{ href: "/admin/members", label: "Members" }} title={member.legalName} />
      <Section>
      <h2 className="display text-2xl">Member</h2>
      <dl className="facts">
        <div>
          <dt>Type</dt>
          <dd className="capitalize">{member.type}</dd>
        </div>
        <div>
          <dt>Primary email</dt>
          <dd>{member.primaryEmail}</dd>
        </div>
        <div>
          <dt>Jurisdiction</dt>
          <dd>{member.jurisdiction ?? "Not set"}</dd>
        </div>
      </dl>

      <h2 className="display text-2xl mt-12">Membership</h2>
      {ms ? (
        <MembershipAdminCard
          membership={{
            id: ms.id,
            memberId: member.id,
            track: ms.track,
            status: ms.status,
            admission: ms.admission,
            seatedAt: ms.seatedAt?.toISOString() ?? null,
            ratifiedAt: ms.ratifiedAt?.toISOString() ?? null,
          }}
        />
      ) : (
        <p className="text-muted mt-2 text-sm">No membership (candidate).</p>
      )}

      <h2 className="display text-2xl mt-12">Access list</h2>
      <ul className="lines mt-3">
        {member.access.map((a) => (
          <li key={a.id}>
            {a.email}, {a.role}
            {a.status === "invited" && ", invited"}
          </li>
        ))}
        {member.access.length === 0 && <li className="text-muted">None.</li>}
      </ul>

      <h2 className="display text-2xl mt-12">Agreement signatories</h2>
      <ul className="lines mt-3">
        {member.agreementSignatories.map((s) => {
          const side = s.signer.memberId === member.id ? "organization" : "council";
          return (
            <li key={s.id} className="flex flex-wrap items-center gap-2">
              <span>
                {s.signerName ?? s.signer.email}{" "}
                <span className="text-xs text-muted">
                  ({s.signer.role}, {side})
                </span>
              </span>
              {s.status === "signed" ? (
                <span className="badge badge-green">
                  Signed {s.agreementVersion}
                  {s.signedAt ? `, ${recordDate(s.signedAt)}` : ""}
                </span>
              ) : (
                <span className="badge badge-amber">Pending {s.agreementVersion}</span>
              )}
              {s.agreementPdfPath && (
                <a
                  href={`/account/agreement/${member.id}?s=${s.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link text-xs"
                >
                  PDF ↓
                </a>
              )}
            </li>
          );
        })}
        {member.agreementSignatories.length === 0 && (
          <li className="text-muted">None designated.</li>
        )}
      </ul>
      </Section>
    </>
  );
}
