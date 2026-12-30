import { auth } from "@/auth";
import { db } from "@/app/lib/db";

/** The signed-in user (with `id`), or null. */
export async function currentUser() {
  return (await auth())?.user ?? null;
}

/** Council-admin grant = verified email present in the admin allowlist. */
export async function isAdmin(email?: string | null) {
  if (!email) return false;
  // Allowlist entries are stored lowercased (seed + /admin/admins); match case-insensitively.
  return !!(
    await db.adminAllowlistEntry.findUnique({
      where: { email: email.toLowerCase() },
    })
  );
}

/**
 * A user's links to Members (their own + every org that lists them), with the
 * Member and its memberships. The basis for the dashboard and entitlements.
 */
export async function effectiveMemberships(userId: string) {
  return db.userMember.findMany({
    where: { userId },
    include: { member: { include: { membership: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function visitorIsMember() {
  const user = await currentUser();
  return !!user?.id && (await effectiveMemberships(user.id)).length > 0;
}

/** Whether the user is a `manager` of the given Member. */
export async function isManagerOf(userId: string, memberId: string) {
  const link = await db.userMember.findUnique({
    where: { userId_memberId: { userId, memberId } },
  });
  return link?.role === "manager";
}
