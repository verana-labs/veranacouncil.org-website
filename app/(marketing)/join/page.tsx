import type { Metadata } from "next";
import Link from "next/link";
import { visitorIsMember } from "@/app/lib/authz";
import { db } from "@/app/lib/db";
import { loadSeatSummary } from "@/app/lib/seats";
import { GOV_DOCS } from "@/app/lib/governance";
import { Closing } from "@/app/components/Closing";
import { Facts, Rule } from "@/app/components/Ledger";
import { PublicTop } from "@/app/components/PublicTop";
import { Steps } from "@/app/components/Steps";

// Live data (seat board / record) on every request, never prerender.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Take a Founding Council Seat",
  description:
    "What a Verana Council seat gives you, what it asks of your organization, and how a seat is filled. No dues. Each member runs a validator node.",
};

export default async function JoinPage() {
  const [seats, holders, isMember] = await Promise.all([
    loadSeatSummary(),
    db.member.findMany({
      where: { membership: { status: "active", listed: true, track: "founding_member" } },
      select: { legalName: true },
    }),
    visitorIsMember(),
  ]);
  const only = seats.seated === 1 ? holders[0]?.legalName : undefined;
  const open = seats.remaining > 0;

  return (
    <>
      <PublicTop
        plate={{
          name: "join",
          alt: "The ring table from behind its nearest chairs, with hills in the distance.",
        }}
        title="Take a seat on the Council"
        lead={`${seats.remaining} of ${seats.cap} seats ${seats.remaining === 1 ? "is" : "are"} open. Each member has one vote and runs one validator node. There are no dues.`}
        limit={{
          title: "An application is not a commitment",
          text: "It is a non-binding expression of interest. Nothing is signed.",
        }}
      >
        {open && !isMember && (
          <Link href="/apply" className="btn btn-primary">
            Start an application
          </Link>
        )}
        <Link href="/contact?topic=council-founding-member" className="link">
          Talk to us first
        </Link>
      </PublicTop>

      <section className="wrap band">
        <div className="duo">
          <div className="tile reveal">
            <h2 className="display h2">A seat gives</h2>
            <dl className="tile-list">
              <div>
                <dt className="display h3">One vote</dt>
                <dd>On the network’s rules, settings, budgets and upgrades, and on who joins.</dd>
              </div>
              <div>
                <dt className="display h3">A say in the drafts</dt>
                <dd>You help write the frameworks while they are still open.</dd>
              </div>
              <div>
                <dt className="display h3">Foundation membership</dt>
                <dd>
                  Free Associate Membership of the Verana Foundation, which owns the
                  specifications.
                </dd>
              </div>
            </dl>
          </div>
          <div className="tile tile-quiet reveal">
            <h2 className="display h2">It does not give</h2>
            <dl className="tile-list">
              <div>
                <dt className="display h3">Extra weight</dt>
                <dd>
                  A founding member has one vote, like any later one. <Rule id="NGF-TRAN-7" />
                </dd>
              </div>
              <div>
                <dt className="display h3">A second seat</dt>
                <dd>
                  A corporate group cannot hold two, in the current draft.{" "}
                  <Rule id="NGF-GOV-14" />
                </dd>
              </div>
              <div>
                <dt className="display h3">A financial return</dt>
                <dd>
                  No token allocation and no revenue share. <Rule id="NGF-GOV-19" />
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section id="commitment" className="wrap band">
        <div className="intro">
          <h2 className="display h2">What a seat asks of you</h2>
          <div className="stack">
            <p>
              These figures are not final. They take effect when the founding General
              Assembly ratifies the framework. Members can change them later by a two-thirds
              vote.
            </p>
            <p>
              <a href={GOV_DOCS.onboardingPdf} target="_blank" rel="noopener" className="link">
                One-page summary for your team (PDF)
              </a>
            </p>
          </div>
        </div>
        <Facts
          rows={[
            {
              term: "Cost",
              detail:
                "No dues and no capital contribution. You pay for your own validator node, a server that helps run the network. After launch, a node budget is planned to help cover running costs. The amount is not set.",
            },
            {
              term: "Term",
              detail: "Three years, renewable. Leaving includes an orderly handover.",
              rule: ["NGF-VAL-10", "NGF-VAL-11"],
            },
            {
              term: "Liability",
              detail:
                "The statutes are planned to exclude members’ liability for the association’s debts.",
            },
            {
              term: "The node",
              detail:
                "Recommended on the test network before launch. Mandatory from the public launch (mainnet), with up to 90 days to join if you are not ready. Test network node today: 4 or more CPU cores, 32 GB of RAM, a 1 TB SSD and a static IP address.",
              rule: ["NGF-VAL-2", "NGF-VAL-3"],
            },
            {
              term: "Someone to run it",
              detail:
                "Your own data center, colocation or cloud, disclosed publicly. You may contract an operator that runs no other member’s node, and you stay accountable.",
              rule: ["NGF-VAL-9", "NGF-VAL-15"],
            },
            {
              term: "Availability",
              detail: "At least 95% over any 30 days. The target is 99.5%.",
              rule: "NGF-VAL-5",
            },
            {
              term: "Prompt reporting",
              detail:
                "A suspected key compromise within 24 hours. A material incident within 72 hours.",
              rule: "NGF-VAL-7",
            },
            {
              term: "Open-source software",
              detail:
                "The node runs software published under the AGPL license. If you modify it, you publish your version too. Upgrades are applied within 14 days by default.",
              rule: ["NGF-VAL-13", "NGF-VAL-14", "NGF-VAL-8"],
            },
            {
              term: "One representative",
              detail: "The person who votes for your organization.",
            },
            {
              term: "Two emergency contacts",
              detail: "They can be reached at all times.",
              rule: "NGF-VAL-17",
            },
          ]}
        />
        <p className="codes-note">
          Codes link to the draft Network Governance Framework (0.4), not in force yet.
        </p>
      </section>

      <section id="admission" className="wrap band">
        <h2 className="display h2 head">How a seat is filled</h2>
        <Steps
          className="steps-row"
          steps={[
            {
              title: "Apply",
              text: "Sign in and send the form. Your application is not published.",
            },
            {
              title: "Review",
              text: "Until incorporation, the steward checks the application. After that, the Membership & Seats Committee does. The review does not admit you.",
            },
            {
              title: "Ballot",
              text: (
                <>
                  Seated members have up to 14 days. Two-thirds of them must accept, so a
                  missing vote counts against you.
                  {only && ` Today ${only} is the only member, so its vote decides alone.`} The{" "}
                  <Link href="/news" className="link">
                    public record
                  </Link>{" "}
                  shows the result with your sector and region. It names you only if you
                  are accepted.
                </>
              ),
            },
            {
              title: "Seat",
              text: "Your legal team reviews the Council Membership Agreement before anyone signs. The founding General Assembly ratifies every seating made before incorporation.",
            },
          ]}
        />
      </section>

      <section id="observers" className="wrap band">
        <div className="aside-left">
          <h2 className="display h2">If you cannot join a Swiss association</h2>
          <div className="stack copy">
            <p>
              Governments and multilateral bodies in that position can take part as
              Public-Sector Observers. Observers do not vote. Governments that can join may
              also apply for a full seat.
            </p>
            <p>
              The steward reviews the application until incorporation, and the Board
              afterwards.
            </p>
            <p>
              <Link href="/apply-observer" className="link link-block">
                Apply as an Observer
              </Link>
            </p>
          </div>
        </div>
      </section>

      <Closing
        title={
          open
            ? `${seats.remaining} ${seats.remaining === 1 ? "seat is" : "seats are"} open`
            : "Every seat is taken"
        }
        text={
          open
            ? "You sign in first. You must be authorized to apply for your organization."
            : "You can still write to the Council."
        }
      >
        {open && !isMember && (
          <Link href="/apply" className="btn btn-primary">
            Start an application
          </Link>
        )}
        <Link href="/contact?topic=council-founding-member" className="btn btn-secondary">
          Ask a question
        </Link>
      </Closing>
    </>
  );
}
