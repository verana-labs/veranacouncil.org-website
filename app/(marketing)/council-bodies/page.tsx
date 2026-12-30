import type { Metadata } from "next";
import Link from "next/link";
import { currentUser } from "@/app/lib/authz";
import {
  listWorkingGroupsWithAccess,
  userActiveClasses,
  type WgClass,
} from "@/app/lib/council-bodies";
import { GOV_DOCS } from "@/app/lib/governance";
import { Rule } from "@/app/components/Ledger";
import { PublicTop } from "@/app/components/PublicTop";
import WorkingGroupCards from "@/app/components/WorkingGroupCards";

export const metadata: Metadata = {
  title: "Governance",
  description:
    "The Verana Council's governance frameworks (Network GF, ECS-EGF, Template EGF), all public drafts, and the committees that prepare them.",
};

// Per-user content (body join state, membership notice) makes this page dynamic.
export const dynamic = "force-dynamic";

const DOCS = [
  {
    name: "The basic credentials",
    status: "Public draft 0.3",
    text: "The Council’s own ecosystem: five digital credentials that say who is behind a service.",
    links: [
      { label: "ECS Ecosystem Governance Framework (ECS-EGF)", href: GOV_DOCS.ecsEgf },
    ],
  },
  {
    name: "A starting point for others",
    status: "Public draft 0.3",
    text: "A template for any ecosystem writing its own rules. The Council does not approve what others build with it.",
    links: [{ label: "Template Ecosystem Governance Framework", href: GOV_DOCS.templateEgf }],
  },
  {
    name: "The rules of the association",
    status: "Outline only",
    text: "How the association runs, and how its members, observers and representatives behave. The statutes, bylaws and code of conduct are still in preparation.",
    links: [
      { label: "Bylaws outline", href: GOV_DOCS.bylaws },
      { label: "Code of Conduct outline", href: GOV_DOCS.codeOfConduct },
    ],
  },
];

export default async function GovernancePage() {
  const user = await currentUser();
  const [bodies, classes] = await Promise.all([
    listWorkingGroupsWithAccess(user?.id ?? null),
    user?.id ? userActiveClasses(user.id) : Promise.resolve(new Set<WgClass>()),
  ]);
  const showMembershipNotice = !user || classes.size === 0;

  return (
    <>
      <PublicTop
        plate={{
          name: "governance",
          alt: "The ring table from the inside, with a sheet of paper on most of the desks.",
        }}
        title="How the Council governs"
        lead="The draft frameworks, written in public, and the bodies that prepare the Council’s decisions."
        limit={{
          title: "None of it is in force yet",
          text: "The frameworks are public drafts. The founding General Assembly has to adopt them.",
        }}
      >
        <a href="#documents" className="btn btn-primary">
          Read the drafts
        </a>
        <a href="#bodies" className="link">
          See the bodies
        </a>
      </PublicTop>

      <section className="wrap band">
        <h2 className="display h2 head">How decisions are made</h2>
        <div className="trio">
          <div className="tile reveal">
            <h3 className="display h3">The network</h3>
            <p>
              Shared rules, settings, budgets and upgrades change only if two-thirds of seated
              members agree. From the public launch, each member votes through its validator
              node.
            </p>
          </div>
          <div className="tile reveal">
            <h3 className="display h3">The association</h3>
            <p>
              Every seated member sits in the General Assembly, with one vote each. It is planned
              to decide on statutes, elect the Board, and approve accounts and budget. It does
              not reopen network votes. <Rule id="NGF-GOV-4" />
            </p>
          </div>
          <div className="tile reveal">
            <h3 className="display h3">The Board</h3>
            <p>
              To be elected by the General Assembly. It will run and represent the association,
              with no authority over the network. <Rule id="NGF-GOV-5" />
            </p>
          </div>
        </div>
        <div className="codes-note stack">
          <p>
            New members are admitted by two-thirds of seated members, by a ballot on this site
            until launch.
          </p>
          <p>
            The Verana Foundation is a separate body. It owns the specifications and maintains
            the software. It does not govern or operate the network.
          </p>
          <p>Codes link to the draft Network Governance Framework (0.4), not in force yet.</p>
        </div>
      </section>

      <section id="documents" className="wrap band">
        <h2 className="display h2 head">The documents</h2>
        <div className="on-dark lead-doc reveal">
          <div>
            <p className="pill">Public draft 0.4</p>
            <h3 className="display h2">The rules every ecosystem shares</h3>
            <p>
              What the Council may and must not do, what members owe, and how the rules change.
              Every ecosystem’s own rules will have to respect it.
            </p>
          </div>
          <a href={GOV_DOCS.networkGf} target="_blank" rel="noopener" className="btn btn-primary">
            Network Governance Framework
          </a>
        </div>
        <ul className="trio docs">
          {DOCS.map((d) => (
            <li key={d.name} className="tile tile-quiet" data-linked={d.links.length === 1}>
              <p>{d.status}</p>
              <h3 className="display h3">{d.name}</h3>
              <p>{d.text}</p>
              <p className="doc-links">
                {d.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener" className="link">
                    {l.label}
                  </a>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="bodies" className="wrap band">
        <div className="intro">
          <h2 className="display h2">The bodies</h2>
          <div className="stack">
            <p>
              Members decide. Committees advise by default. <Rule id="NGF-GOV-11" />
            </p>
            {showMembershipNotice && (
              <p>
                Members and Observers can join a body once they are admitted.{" "}
                <Link href="/join" className="link">
                  What a seat involves
                </Link>
              </p>
            )}
          </div>
        </div>
        <div className="intro-body">
          <WorkingGroupCards groups={bodies} />
        </div>
      </section>

      <section className="wrap band band-last">
        <div className="aside-left">
          <h2 className="display h2">Issuing credentials without a seat</h2>
          <div className="stack copy">
            <p>
              Organization and Persona (individual) credentials are issued through accredited
              participants, recruited separately from seats. Nobody can be accredited before the
              ECS-EGF is ratified and the criteria are published.
            </p>
            <p>
              <Link href="/contact?topic=ecs-participant" className="link link-block">
                Express interest
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
