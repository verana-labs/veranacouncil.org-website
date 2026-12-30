import { db } from "@/app/lib/db";
import { loadSeatSummary, regionLabel, sectorLabel } from "@/app/lib/seats";
import { recordDate } from "@/app/lib/record-text";
import SeatRegister from "@/app/components/SeatRegister";

export default async function SeatBoard({
  list = false,
  children,
}: {
  list?: boolean;
  children?: React.ReactNode;
}) {
  const [summary, holders] = await Promise.all([
    loadSeatSummary(),
    db.member.findMany({
      where: { membership: { status: "active", listed: true, track: "founding_member" } },
      include: { membership: true },
      orderBy: { membership: { seatedAt: "asc" } },
    }),
  ]);

  return (
    <SeatRegister
      cap={summary.cap}
      seated={summary.seated}
      names={holders.map((m) => m.legalName)}
      intro={children}
    >
      {list && holders.length > 0 && (
        <ul className="holders">
          {holders.map((m) => (
            <li key={m.id}>
              <span className="holder-who">
                {m.logoUri && m.logoDisplayConsent && (
                  <span className="holder-logo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/logo/${m.id}?v=${m.updatedAt.getTime()}`} alt="" />
                  </span>
                )}
                <span className="display h3">
                  {m.website ? (
                    <a href={m.website} target="_blank" rel="noopener noreferrer" className="record-link">
                      {m.legalName}
                    </a>
                  ) : (
                    m.legalName
                  )}
                </span>
              </span>
              <span className="holder-facts">
                {[
                  m.membership?.sector && sectorLabel(m.membership.sector),
                  m.membership?.region && regionLabel(m.membership.region),
                  m.membership?.seatedAt && `seated on ${recordDate(m.membership.seatedAt)}`,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </SeatRegister>
  );
}
