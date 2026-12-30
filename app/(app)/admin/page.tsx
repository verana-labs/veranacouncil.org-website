import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser, isAdmin } from "@/app/lib/authz";
import { PageHero, Section } from "@/app/components/PageHero";

export const metadata: Metadata = { title: "Admin" };

const FEATURES: { href: string; label: string; description: string }[] = [
  {
    href: "/admin/members",
    label: "Members",
    description: "Browse members and memberships, and open signed agreements.",
  },
  {
    href: "/admin/candidacies",
    label: "Candidacies",
    description: "Checks, queue, ballots and steward designations.",
  },
  {
    href: "/admin/council-bodies",
    label: "Bodies & committees",
    description: "Create and manage the Council bodies and their meetings.",
  },
  {
    href: "/admin/admins",
    label: "Admins",
    description: "Manage the Council admin allowlist.",
  },
  {
    href: "/admin/settings",
    label: "Settings",
    description: "Membership Agreement versions, integrity, and activation.",
  },
  {
    href: "/admin/audit",
    label: "Audit log",
    description: "Review administrative actions taken in the console.",
  },
];

export default async function AdminPage() {
  const user = await currentUser();
  // Hide existence from non-admins (defence in depth on top of middleware).
  if (!user || !(await isAdmin(user.email))) notFound();

  return (
    <>
      <PageHero
        title="Administration"
        lead="Members, candidacies, council bodies, admins and the Membership Agreement."
      />
      <Section>
        <div className="console-list">
          {FEATURES.map((f) => (
            <Link key={f.href} href={f.href} className="card">
              <h2>{f.label}</h2>
              <p className="text-muted">{f.description}</p>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
