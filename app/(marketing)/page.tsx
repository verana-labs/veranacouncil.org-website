import Link from "next/link";
import { visitorIsMember } from "@/app/lib/authz";
import { db } from "@/app/lib/db";
import { loadSeatSummary } from "@/app/lib/seats";
import { Scene } from "@/app/components/Scene";
import { ruleHref, type RuleId } from "@/app/components/Ledger";
import { Steps } from "@/app/components/Steps";

// Live data (seat board / record) on every request, never prerender.
export const dynamic = "force-dynamic";

const LIMITS: { title: string; rule: RuleId }[] = [
  { title: "freeze or seize a balance", rule: "NGF-POW-12" },
  { title: "issue or own the token", rule: "NGF-POW-9" },
  { title: "set the rules of someone else’s ecosystem", rule: "NGF-POW-7" },
  { title: "be controlled by one company", rule: "NGF-POW-10" },
];

export default async function HomePage() {
  const [seats, holders, isMember] = await Promise.all([
    loadSeatSummary(),
    db.member.findMany({
      where: { membership: { status: "active", listed: true, track: "founding_member" } },
      orderBy: { membership: { seatedAt: "asc" } },
      select: { legalName: true },
    }),
    visitorIsMember(),
  ]);
  const taken = seats.seated === 1 ? "One seat is taken" : `${seats.seated} seats are taken`;
  const open = seats.remaining === 1 ? "one is open" : `${seats.remaining} are open`;
  const holder = seats.seated === 1 ? holders[0]?.legalName : undefined;
  const votes = Math.ceil((2 * seats.cap) / 3);

  return (
    <>
      <section className="hero">
        <Scene
          name="land"
          tall="land-tall"
          sizes="max(100vw, 160svh)"
          alt="A ring table with 25 oak chairs on open grassland, under a wide sky. One chair is purple, the others are pale and empty."
          priority
        />
        <div className="wrap centred hero-text">
          <h1 className="display hero-title">
            The council that will govern <span>the Verana network</span>
          </h1>
          <p className="lead">
            Up to {seats.cap} organizations, one vote each. {taken}, {open}.
          </p>
          <div className="actions">
            <a href="#seat" className="btn btn-primary">
              See what a seat involves
            </a>
            <a href="#apply" className="btn btn-secondary">
              {seats.remaining > 0 ? "How to apply" : "How seats are filled"}
            </a>
          </div>
        </div>
      </section>

      <section className="on-dark ground">
        <div className="wrap centred">
          <h2 className="pill reveal">What the Council is</h2>
          <p className="display statement reveal">
            Verana is a public network, in preparation, for checking who you are dealing
            with online.{" "}
            <span>
              The Council will govern it, as a{" "}
              <span className="whitespace-nowrap">non-profit</span> Swiss association in
              formation.
            </span>
          </p>
          <p className="actions ground-more">
            <a href="https://verana.io" target="_blank" rel="noopener" className="btn btn-secondary">
              See how Verana works
            </a>
          </p>
          <p className="ground-note">
            The table is a 3D illustration.
            {holder && ` The purple seat is taken, by ${holder}.`}
          </p>
        </div>
      </section>

      <section id="seat" className="wrap band">
        <div className="centred head reveal">
          <h2 className="display h1">What a seat involves</h2>
        </div>
        <div className="seat-cards">
          <div className="tile reveal">
            <h3 className="display h2">You get</h3>
            <dl className="tile-list">
              <div>
                <dt className="display h3">One vote</dt>
                <dd>On rules, settings, budgets, software upgrades and new members.</dd>
              </div>
              <div>
                <dt className="display h3">A say in the drafts</dt>
                <dd>You help write the rules while they are still open.</dd>
              </div>
              <div>
                <dt className="display h3">Foundation membership</dt>
                <dd>Free Associate Membership of the Verana Foundation.</dd>
              </div>
            </dl>
          </div>
          <div className="panel seat-image reveal">
            <Scene
              name="open-seat"
              sizes="(max-width: 60rem) 100vw, 29rem"
              alt="One pale, empty chair drawn back from the table, on the grass."
            />
          </div>
          <div className="tile reveal">
            <h3 className="display h2">You take on</h3>
            <dl className="tile-list">
              <div>
                <dt className="display h3">One validator node</dt>
                <dd>
                  A server that helps run the network, at your cost. Mandatory from the public
                  launch, with up to 90 days to join if you are not ready.
                </dd>
              </div>
              <div>
                <dt className="display h3">A three-year term</dt>
                <dd>Renewable, with one voting representative and two emergency contacts.</dd>
              </div>
              <div>
                <dt className="display h3">No dues</dt>
                <dd>
                  No capital contribution either. A seat is not an investment: no token allocation,
                  no revenue share.
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="section-end">
          <Link href="/join" className="btn btn-secondary">
            Everything a seat asks of you
          </Link>
          <p className="section-note">
            These terms are drafts until the founding General Assembly ratifies them.
          </p>
        </div>
      </section>

      <section className="wrap band">
        <div className="centred head reveal">
          <h2 className="display h1">Where things stand</h2>
        </div>
        <ol className="path reveal">
          <li data-now="true">
            <p>Now</p>
            <h3 className="display">In formation</h3>
            <p>
              2060&nbsp;OÜ represents the association as{" "}
              <Link href="/about#steward" className="link">
                steward
              </Link>
              . The rules are{" "}
              <Link href="/council-bodies#documents" className="link">
                public drafts
              </Link>
              .
            </p>
          </li>
          <li>
            <p>Next</p>
            <h3 className="display">Founding General Assembly</h3>
            <p>
              It has to ratify the rules before they apply, and every seating made before
              incorporation.
            </p>
          </li>
          <li>
            <p>Targeted for Q1 2027</p>
            <h3 className="display">Public launch</h3>
            <p>The main network (mainnet) opens, and the steward’s remaining duties end.</p>
          </li>
        </ol>
      </section>

      <section className="wrap band">
        <div className="panel panel-split reveal">
          <div className="votes-plan">
            <Scene
              name="plan-votes"
              sizes="(max-width: 60rem) 100vw, 39rem"
              alt={`The ring table on the grass, seen from above, with a ballot paper at ${votes} of its ${seats.cap} seats.`}
            />
            <p className="votes-count" aria-hidden="true">
              <span className="display">
                {votes} of {seats.cap}
              </span>
              votes decide
            </p>
          </div>
          <div className="panel-text">
            <h2 className="display h1">Two-thirds decide</h2>
            <p className="lead">
              Changes to the network and new members need two-thirds of seated members. With
              all {seats.cap} seats filled, that is {votes} votes.
            </p>
            <div className="actions">
              <Link href="/council-bodies" className="btn btn-primary">
                How the Council decides
              </Link>
              <Link href="/members" className="link">
                Who holds a seat
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band">
        <div className="on-dark cannot centred">
          <h2 className="display h1 cannot-title">The Council cannot</h2>
          <ul className="display h1 cannot-lines">
            {LIMITS.map((l) => (
              <li key={l.rule} className="reveal">
                <a href={ruleHref(l.rule)} target="_blank" rel="noopener">
                  {l.title}
                </a>
              </li>
            ))}
          </ul>
          <p className="cannot-note">
            Each line links to its rule in the draft framework, not in force yet.{" "}
            <Link href="/about#limits" className="link">
              See all the limits
            </Link>
          </p>
        </div>
      </section>

      <section id="apply" className="band-tint">
        <div className="wrap apply">
          <div className="apply-head reveal">
            <h2 className="display h1">
              {seats.remaining > 0 ? "How to apply" : "How seats are filled"}
            </h2>
            <p className="lead">
              {seats.remaining > 0
                ? "Companies, governments, standards bodies, universities and non-profits can apply, from any region."
                : "Every seat is taken. You can still write to the Council."}
            </p>
          </div>
          <div className="apply-steps reveal">
            <Steps
              steps={[
                {
                  title: "Apply",
                  text: "A non-binding expression of interest. Nothing is signed.",
                },
                {
                  title: "Review",
                  text: "Until incorporation, the steward, 2060\u00a0OÜ, checks the application.",
                },
                {
                  title: "Ballot",
                  text: "Members have up to 14 days. You hold a seat only if two-thirds of those seated accept.",
                },
                {
                  title: "Seat",
                  text: "Your legal team reviews the membership agreement before anyone signs it.",
                },
              ]}
            />
            <p className="apply-observer">
              Governments and multilateral bodies that cannot join a Swiss association can{" "}
              <Link href="/join#observers" className="link">
                take part as Observers
              </Link>
              . They can speak, not vote.
            </p>
          </div>
          <div className="actions apply-actions">
            {seats.remaining > 0 && !isMember && (
              <Link href="/apply" className="btn btn-primary">
                Start an application
              </Link>
            )}
            <Link href="/contact?topic=council-founding-member" className="btn btn-secondary">
              Talk to us first
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
