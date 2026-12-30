import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/app/lib/db";
import { currentUser, isAdmin } from "@/app/lib/authz";
import { recordDate } from "@/app/lib/record-text";
import { PageHero, Section } from "@/app/components/PageHero";

export const metadata: Metadata = { title: "Audit log · Admin" };

export default async function AdminAuditPage() {
  const user = await currentUser();
  if (!user || !(await isAdmin(user.email))) notFound();

  const actions = await db.adminAction.findMany({
    orderBy: { at: "desc" },
    take: 100,
  });

  return (
    <>
      <PageHero
        back={{ href: "/admin", label: "Admin" }}
        title="Audit log"
        lead="The 100 most recent admin actions."
      />
      <Section>
        {actions.length === 0 ? (
          <p className="text-muted">Nothing logged yet.</p>
        ) : (
          <table className="sheet">
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">Actor</th>
                <th scope="col">Action</th>
                <th scope="col">Target</th>
              </tr>
            </thead>
            <tbody>
              {actions.map((a) => (
                <tr key={a.id}>
                  <td className="text-muted">
                    {recordDate(a.at)}, {a.at.toISOString().slice(11, 16)} UTC
                  </td>
                  <td className="text-muted" data-label="Actor">{a.actorEmail}</td>
                  <td className="sheet-main">{a.action}</td>
                  <td className="text-muted" data-label="Target">
                    {a.targetType}
                    {a.targetId ? `, ${a.targetId.slice(0, 8)}` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Section>
    </>
  );
}
