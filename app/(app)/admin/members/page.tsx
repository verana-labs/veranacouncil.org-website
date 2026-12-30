import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/app/lib/db";
import { currentUser, isAdmin } from "@/app/lib/authz";
import { PageHero, Section } from "@/app/components/PageHero";
import { toggleListed } from "./actions";

const TRACK_LABEL = { founding_member: "Founding Member", observer: "Observer" };
const TYPE_LABEL = { organization: "Organization" };

export const metadata: Metadata = { title: "Members · Admin" };

export default async function AdminMembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await currentUser();
  if (!user || !(await isAdmin(user.email))) notFound();

  const { q } = await searchParams;
  const members = await db.member.findMany({
    where: q
      ? {
          OR: [
            { legalName: { contains: q, mode: "insensitive" } },
            { primaryEmail: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: {
      membership: true,
      // Signing progress on the agreement (across designated signatories).
      agreementSignatories: { select: { status: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <>
      <PageHero back={{ href: "/admin", label: "Admin" }} title="Members" />
      <Section>
        <form className="flex gap-2">
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search name or email"
            className="field w-64"
          />
          <button type="submit" className="btn">
            Search
          </button>
        </form>

        {members.length === 0 ? (
          <p className="text-muted mt-6">No members found.</p>
        ) : (
          <table className="sheet mt-6">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Type</th>
                <th scope="col">Membership</th>
                <th scope="col">Email</th>
                <th scope="col">Signed Agreement</th>
                <th scope="col">Directory</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const ms = m.membership;
                const sigTotal = m.agreementSignatories.length;
                const sigSigned = m.agreementSignatories.filter(
                  (s) => s.status === "signed",
                ).length;
                return (
                  <tr key={m.id}>
                    <td className="sheet-main">
                      <Link href={`/admin/members/${m.id}`} className="record-link">
                        {m.legalName}
                      </Link>
                    </td>
                    <td className="text-muted" data-label="Type">{TYPE_LABEL[m.type]}</td>
                    <td className="text-muted" data-label="Membership">
                      {ms ? `${TRACK_LABEL[ms.track]}, ${ms.status}` : "Candidate"}
                    </td>
                    <td className="text-muted" data-label="Email">{m.primaryEmail}</td>
                    <td data-label="Signed agreement">
                      {sigTotal > 0 ? (
                        <Link
                          href={`/admin/members/${m.id}`}
                          className={
                            sigSigned === sigTotal
                              ? "text-green-700 hover:underline"
                              : "link"
                          }
                        >
                          {sigSigned}/{sigTotal} signed
                        </Link>
                      ) : (
                        <span className="text-muted">None</span>
                      )}
                    </td>
                    <td data-label="Directory">
                      {ms ? (
                        <form action={toggleListed} className="flex items-center gap-2">
                          <input type="hidden" name="membershipId" value={ms.id} />
                          {ms.status === "pending" ? (
                            <span className="badge badge-amber">Pending</span>
                          ) : (
                            <span className={`badge ${ms.listed ? "badge-accent" : ""}`}>
                              {ms.listed ? "Listed" : "Not listed"}
                            </span>
                          )}
                          <button
                            type="submit"
                            className="sheet-action"
                            title={
                              ms.status === "pending"
                                ? "Accept this application and show it on /members"
                                : ms.listed
                                  ? "Remove from the public /members page"
                                  : "Show on the public /members page"
                            }
                          >
                            {ms.status === "pending"
                              ? "Accept & list"
                              : ms.listed
                                ? "Unlist"
                                : "List"}
                          </button>
                        </form>
                      ) : (
                        <span className="text-muted">No action</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Section>
    </>
  );
}
