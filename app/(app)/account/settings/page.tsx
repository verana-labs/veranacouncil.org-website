import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/app/lib/authz";
import { db } from "@/app/lib/db";
import SettingsForm from "./SettingsForm";
import { PageHero, Section } from "@/app/components/PageHero";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await currentUser();
  if (!user?.id) redirect("/login");
  const record = await db.user.findUnique({ where: { id: user.id } });

  return (
    <>
      <PageHero back={{ href: "/account", label: "Your account" }} title="How you appear" />

      <Section>
          <SettingsForm
            displayName={record?.displayName ?? null}
            providerName={record?.name ?? null}
          />
      </Section>
    </>
  );
}
