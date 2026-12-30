import Link from "next/link";
import { LimitNote, type Limit } from "@/app/components/Limit";

export function PageHero({
  back,
  title,
  lead,
  limit,
  children,
}: {
  back?: { href: string; label: string };
  title: string;
  lead?: React.ReactNode;
  limit?: Limit;
  children?: React.ReactNode;
}) {
  return (
    <section className={`wrap page-hero ${limit ? "lined" : ""}`}>
      <div className="within">
        {back && (
          <Link href={back.href} className="back-link">
            {back.label}
          </Link>
        )}
        <h1 className="display h1">{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>
      {limit && (
        <div className="beyond">
          <LimitNote {...limit} />
        </div>
      )}
    </section>
  );
}

export function Section({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={`wrap console-band ${className}`}>{children}</section>;
}
